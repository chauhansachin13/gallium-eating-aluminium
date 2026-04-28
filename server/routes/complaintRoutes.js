import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import {
  submitComplaint,
  listComplaints,
  getComplaint,
  findByStudent,
  deleteComplaint,
  submitFeedback,
} from '../controllers/complaintController.js';

const router = Router();

router.get('/',                    listComplaints);
router.get('/student/:query',      findByStudent);
router.get('/:id',                 getComplaint);
router.post('/', upload.array('photos', 5), submitComplaint);
router.patch('/:id/feedback',      submitFeedback);
router.delete('/:id',              deleteComplaint);

export default router;
