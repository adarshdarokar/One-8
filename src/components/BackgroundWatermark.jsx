import React, { memo } from 'react';

function BackgroundWatermark() {
  return (
    <div className="watermark">
      <img src="/assets/logo/watermark-0ne8.png" alt="ONE8 Watermark" loading="lazy" decoding="async" />
    </div>
  );
}

export default memo(BackgroundWatermark);
