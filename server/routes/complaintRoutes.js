import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import {
  submitComplaint,
  listComplaints,
  getComplaint,
  findByStudent,
  deleteComplaint
} from '../controllers/complaintController.js';

const router = Router();

router.get('/',                    listComplaints);
router.get('/student/:query',      findByStudent);
router.get('/:id',                 getComplaint);
router.post('/', upload.array('photos', 5), submitComplaint);
router.delete('/:id',              deleteComplaint);

export default router;
