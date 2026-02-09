const express = require('express');
const router = express.Router();
const { getCars, getCarById, getCities, checkAvailability } = require('../controllers/carController');

router.get('/cities', getCities);
router.get('/', getCars);
router.get('/:id', getCarById);
router.post('/:id/check-availability', checkAvailability);

module.exports = router;
