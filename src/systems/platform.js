const $ = id => document.getElementById(id);
const canvas = $('field');
const ctx = canvas.getContext('2d');
const FIELD_W=960, FIELD_H=580;
canvas.width=FIELD_W*2; canvas.height=FIELD_H*2;
ctx.setTransform(2,0,0,2,0,0);
ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
const STORAGE_KEY = 'starlight-demo-v4';

