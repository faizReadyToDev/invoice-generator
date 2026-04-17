const express = require('express');
const router = express.Router();
const {
  getItems,
  getItem,
  setItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');

router.route('/').get(getItems).post(setItem);
router.route('/:id').get(getItem).put(updateItem).delete(deleteItem);

module.exports = router;
