import { Router } from 'express';
const router: Router = Router();
router.post('/event', (req, res) => res.json({ message: 'Event logged' }));
router.get('/stats', (req, res) => res.json({ stats: {} }));
export default router;
