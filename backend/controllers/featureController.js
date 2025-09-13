const { readFeatures, writeFeatures } = require('../config/db');

async function getFeatures(req, res) {
  const features = await readFeatures();
  res.json({ features: features.sort((a, b) => b.votes - a.votes || new Date(b.createdAt) - new Date(a.createdAt)) });
}

async function getFeature(req, res) {
  const features = await readFeatures();
  const feature = features.find(f => f.id === parseInt(req.params.id));
  if (!feature) return res.status(404).json({ error: 'Feature not found' });
  res.json({ feature });
}

async function createFeature(req, res) {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const features = await readFeatures();
  if (features.some(f => f.title.toLowerCase() === title.toLowerCase())) return res.status(400).json({ error: 'Feature exists' });

  const newFeature = { id: Math.max(0, ...features.map(f => f.id)) + 1, title, description, authorId: req.user.userId, authorUsername: req.user.username, votes: 0, voters: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  features.push(newFeature);
  await writeFeatures(features);

  res.status(201).json({ feature: newFeature });
}

async function voteFeature(req, res) {
  const features = await readFeatures();
  const feature = features.find(f => f.id === parseInt(req.params.id));
  if (!feature) return res.status(404).json({ error: 'Feature not found' });

  if (feature.authorId === req.user.userId) return res.status(403).json({ error: 'Cannot upvote your own feature' });

  const hasVoted = feature.voters.includes(req.user.userId);
  feature.voters = hasVoted ? feature.voters.filter(v => v !== req.user.userId) : [...feature.voters, req.user.userId];
  feature.votes += hasVoted ? -1 : 1;
  feature.updatedAt = new Date().toISOString();

  await writeFeatures(features);
  res.json({ feature, hasVoted: !hasVoted });
}

module.exports = { getFeatures, getFeature, createFeature, voteFeature };
