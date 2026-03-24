import React, { useState } from 'react';

export default function StarRating(props) {
  var [hovered, setHovered] = useState(0);
  var [selected, setSelected] = useState(0);

  function handleClick(score) {
    setSelected(score);
    props.onRate(score);
  }

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(function(star) {
        return (
          <button
            key={star}
            type="button"
            className={'text-3xl transition ' + (star <= (hovered || selected) ? 'text-yellow-400' : 'text-gray-300')}
            onMouseEnter={function() { setHovered(star); }}
            onMouseLeave={function() { setHovered(0); }}
            onClick={function() { handleClick(star); }}
          >
            ★
          </button>
        );
      })}
      {selected > 0 && (
        <span className="ml-2 text-sm text-gray-500 self-center">{selected} / 5</span>
      )}
    </div>
  );
}
