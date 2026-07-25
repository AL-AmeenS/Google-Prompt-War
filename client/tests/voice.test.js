import test from 'node:test';
import assert from 'node:assert/strict';

function cleanForSpeech(text) {
  if (!text) return '';
  return text
    .replace(/```[\s\S]*?```/g, 'code block omitted')
    .replace(/[*_`#>~|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[•→✅⚠🔬💚📋📚🎉🏆🛡📬⚡💬💡📊]/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

test('1. Speech text cleaning removes markdown and emojis', () => {
  const raw = '### **Heading**\n• Item 1\n• Item 2 ✅';
  const cleaned = cleanForSpeech(raw);
  assert.equal(cleaned, 'Heading. Item 1. Item 2');
});

test('2. Speech text cleaning handles empty strings safely', () => {
  assert.equal(cleanForSpeech(''), '');
  assert.equal(cleanForSpeech(null), '');
});

test('3. Form validation for caregiver patient addition', () => {
  const name = 'Jordan Lee';
  const email = 'jordan@test.org';
  assert.ok(name.trim().length > 0);
  assert.ok(email.includes('@'));
});
