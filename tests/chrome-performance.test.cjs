const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = path => fs.readFileSync(require.resolve(`../${path}`), 'utf8');

test('Chrome capture preserves UI detail at large Retina PiP sizes', () => {
  const offscreen = read('ChromeExtension/offscreen.js');
  assert.match(offscreen, /maxWidth: 2560, maxHeight: 1440, maxFrameRate: 30/);
  assert.match(offscreen, /maxBitrate = 12000000/);
  assert.match(offscreen, /session\.videoElement \? 'motion' : 'detail'/);
  assert.match(offscreen, /session\.videoElement \? 'maintain-framerate' : 'maintain-resolution'/);
  assert.doesNotMatch(offscreen, /maxBitrate = 40000000/);
  assert.doesNotMatch(offscreen, /maxFrameRate: 60/);
});

test('viewport checks no longer inject script four times per second', () => {
  const background = read('ChromeExtension/background.js');
  assert.match(background, /setTimeout\(\(\) => updateViewport\(session\), 1500\)/);
  assert.doesNotMatch(background, /updateViewport\(session\), 250\)/);
});

test('native window capture keeps Retina detail and caps queue depth', () => {
  const stream = read('Piply/ScreenStreamSession.swift');
  assert.match(stream, /min\(1, 2560 \/ sourceWidth, 1440 \/ sourceHeight\)/);
  assert.match(stream, /configuration\.queueDepth = 3/);
});

test('focused-app shortcut ignores tiny transient windows when a full app window exists', () => {
  const picker = read('Piply/SourcePickerModel.swift');
  assert.match(picker, /frame\.width >= 240 && \$0\.window\.frame\.height >= 160/);
  assert.match(picker, /let selectable = substantial\.isEmpty \? candidates : substantial/);
});

test('native receiver crops a tab stream to the selected video rectangle', () => {
  const preview = read('Piply/CapturePreviewView.swift');
  assert.match(preview, /viewport\?\.sourceWidth/);
  assert.match(preview, /viewport\?\.crop/);
  assert.match(preview, /crop\.x \* sourceScale/);
});
