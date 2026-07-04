const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/accountsController');

router.get('/', ctrl.listAccounts);
router.post('/', ctrl.createAccount);
router.get('/:id', ctrl.getAccount);
router.delete('/:id', ctrl.deleteAccount);
router.post('/:id/sync', ctrl.syncAccountHandler);

module.exports = router;
