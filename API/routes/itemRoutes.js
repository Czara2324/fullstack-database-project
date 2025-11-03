//defines a router for handling HTTP requests related to items in the database

const express = require('express');
const itemRouter = express.Router();
const db = require('../db');
const upload = require('../storage');
const auth = require('../middleware/auth');

// Helper function to ensure an item belongs to current user OR is a default item
function ensureAccess(itemId, userId, cb){
  db.query('SELECT * FROM items WHERE id = ? AND (user_id = ? OR user_id IS NULL) LIMIT 1', [itemId, userId], (err, results) => {
    if (err) return cb(err);
    if (!results.length) return cb(null, false, null);
    return cb(null, true, results[0]);
  });
}

// Helper function to check ownership (user's own items only)
function ensureOwnership(itemId, userId, cb){
  db.query('SELECT * FROM items WHERE id = ? AND user_id = ? LIMIT 1', [itemId, userId], (err, results) => {
    if (err) return cb(err);
    if (!results.length) return cb(null, false);
    return cb(null, true);
  });
}

// GET /items - Show user's items + default items, optionally filtered by category
itemRouter.get('/', auth, (req, res) => {
  let sql = `
    SELECT items.*, categories.name AS category,
           CASE 
             WHEN items.user_id IS NULL THEN 'default'
             ELSE 'personal'
           END as item_type
    FROM items
    JOIN categories ON items.category_id = categories.id
    WHERE items.user_id = ? OR items.user_id IS NULL
  `;
  
  let params = [req.userId];
  
  if(req.query.category){
    sql += ' AND categories.name = ?';
    params.push(req.query.category);
  }
  
  sql += ' ORDER BY items.user_id IS NULL DESC, items.name';

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({error: err.message});
    }
    res.json(results);
  });
});

// GET /my-items - Show only user's personal items
itemRouter.get('/my-items', auth, (req, res) => {
  let sql = `
    SELECT items.*, categories.name AS category
    FROM items
    JOIN categories ON items.category_id = categories.id
    WHERE items.user_id = ?
  `;
  
  let params = [req.userId];
  
  if(req.query.category){
    sql += ' AND categories.name = ?';
    params.push(req.query.category);
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({error: err.message});
    }
    res.json(results);
  });
});

// GET /items/:id - Retrieve single item (user's own or default)
itemRouter.get('/:id', auth, (req, res) => {
  const itemId = req.params.id;

  const sql = `
    SELECT items.*, categories.name AS category,
           CASE 
             WHEN items.user_id IS NULL THEN 'default'
             ELSE 'personal'
           END as item_type
    FROM items
    JOIN categories ON items.category_id = categories.id
    WHERE items.id = ? AND (items.user_id = ? OR items.user_id IS NULL)
    LIMIT 1
  `;
  db.query(sql, [itemId, req.userId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({error: err.message});
    }
    if (!results.length) return res.status(404).json({ message: 'Item not found' });
    res.json(results[0]);
  });
});

// POST /items - Create new item (always belongs to current user)
itemRouter.post('/', auth, upload.single('image'), (req, res) => {
  const { name, description, category_id } = req.body;
  const image_filename = req.file ? req.file.filename : null;

  if (!name || !description || !category_id) {
    return res.status(400).json({ message: 'name, description, category_id required' });
  }

  const addProductSQL = `
    INSERT INTO items (name, description, image_filename, category_id, user_id)
    VALUES (?, ?, ?, ?, ?)
  `;
  db.query(addProductSQL, [name, description, image_filename, category_id, req.userId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({error: err.message});
    }
    res.status(201).json({message: "Item added successfully", id: results.insertId});
  });
});

// PUT /items/:id - Update item (with copy-on-write for default items)
itemRouter.put('/:id', auth, upload.single('image'), (req, res) => {    
    const { id } = req.params;
    const { name, description, category_id } = req.body;
    const image_filename = req.file ? req.file.filename : null;

    // First ensure user can access this item (own item or default item)
    ensureAccess(id, req.userId, (err, hasAccess, item) => {
      if (err) {
        console.error('Access check error:', err);
        return res.status(500).json({error: err.message});
      }
      if (!hasAccess) return res.status(404).json({ message: 'Item not found' });

      // If it's a default item (user_id IS NULL), create a personal copy
      if (item.user_id === null) {
        const createCopySQL = `
          INSERT INTO items (name, description, image_filename, category_id, user_id)
          VALUES (?, ?, ?, ?, ?)
        `;
        
        db.query(createCopySQL, [
          name, 
          description, 
          image_filename || item.image_filename, // Use new image or keep original
          category_id, 
          req.userId
        ], (err, results) => {
          if (err) {
            console.error('Copy creation error:', err);
            return res.status(500).json({error: err.message});
          }
          
          res.json({
            message: "Personal copy created from default item",
            id: results.insertId,
            action: "copied"
          });
        });
      } else {
        // It's the user's own item, update directly
        const queryParams = [name, description, category_id];
        let updateProductSQL = `UPDATE items SET name = ?, description = ?, category_id = ?`;

        if (image_filename) {
          updateProductSQL += `, image_filename = ?`;
          queryParams.push(image_filename);
        }

        updateProductSQL += ` WHERE id = ? AND user_id = ? LIMIT 1`;
        queryParams.push(id, req.userId);

        db.query(updateProductSQL, queryParams, (err) => {
          if (err) {
            console.error('Update error:', err);
            return res.status(500).json({error: err.message});
          }
          res.json({
            message: "Item updated successfully",
            action: "updated"
          });
        });
      }
    });
});

// DELETE /items/:id - Delete item (only user's own items, not defaults)
itemRouter.delete('/:id', auth, (req, res) => {
    const { id } = req.params;

    ensureOwnership(id, req.userId, (err, isOwner) => {
      if (err) {
        console.error('Ownership check error:', err);
        return res.status(500).json({error: err.message});
      }
      if (!isOwner) {
        return res.status(403).json({ 
          message: 'You can only delete your own items. Default items cannot be deleted.' 
        });
      }
      
      db.query(`DELETE FROM items WHERE id = ? AND user_id = ? LIMIT 1`, [id, req.userId], (err) => {
        if (err) {
          console.error('Delete error:', err);
          return res.status(500).json({error: err.message});
        }
        res.json({ message: 'Item deleted successfully' });
      });
    });
});

module.exports = itemRouter;