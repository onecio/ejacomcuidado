import { Router } from 'express';
const router: Router = Router();
router.get('/communities', (req, res) => res.json({ communities: [] }));
router.post('/communities', (req, res) => res.json({ message: 'Created' }));
router.get('/posts', (req, res) => res.json({ posts: [] }));
router.post('/posts', (req, res) => res.json({ message: 'Created' }));
export default router;
