import React, { memo } from 'react';

/**
 * Reusable CricketProductCard Component.
 * Shared by CricketCollection and SearchOverlay to guarantee identical
 * card layout, typography, image proportions, and tactile haptic interactions.
 */
function CricketProductCard({
  product,
  slideType = 'shoes',
  isWishlisted = false,
  isInCart = false,
  isNotified = false,
  eagerImage = false,
  onCardInteract,
  onToggleWishlist,
  onAddToCart,
  onNotifyMe,
  onSwatchInteract,
}) {
  const variantClass =
    slideType === 'shoes' ? ' cricket-card--men-shoes' : ' cricket-card--men-clothing';

  return (
    <article
      className={`cricket-card cricket-card--${slideType}${variantClass}`}
      onClick={onCardInteract}
    >
      <div className="cricket-card-media">
        {product.badge && <span className="cricket-card-badge">{product.badge}</span>}
        <button
          type="button"
          className={`cricket-wishlist-btn${isWishlisted ? ' active' : ''}`}
          onClick={(e) => onToggleWishlist?.(e, product.id)}
          aria-label={`Add ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <img
          src={product.image}
          alt={product.alt}
          className="cricket-card-img"
          loading={eagerImage ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
      </div>

      <div className="cricket-card-body">
        <span className="cricket-card-category">{product.category}</span>
        <h3 className="cricket-card-title">{product.name}</h3>

        {product.rating && product.reviews && (
          <div className="cricket-card-rating">
            <span className="cricket-rating-star" aria-hidden="true">
              ★
            </span>
            <span className="cricket-rating-val">{product.rating}</span>
            <span className="cricket-rating-count">({product.reviews})</span>
          </div>
        )}

        {product.price && <div className="cricket-card-price">{product.price}</div>}

        <div className="cricket-card-footer">
          <div className="cricket-swatches" aria-label="Available colors">
            {product.swatches?.map((swatch, sIdx) => (
              <span
                key={sIdx}
                role="button"
                tabIndex={0}
                className="cricket-swatch"
                style={{ backgroundColor: swatch.color }}
                title={swatch.label}
                aria-label={`Select color ${swatch.label}`}
                onClick={onSwatchInteract}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSwatchInteract?.(e);
                  }
                }}
              />
            ))}
          </div>

          {product.soldOut ? (
            <button
              type="button"
              className={`cricket-notify-btn${isNotified ? ' active' : ''}`}
              onClick={(e) => onNotifyMe?.(e, product.id)}
              aria-label={`Notify me when ${product.name} is back in stock`}
              aria-pressed={isNotified}
            >
              {isNotified ? 'Notified' : 'Notify Me'}
            </button>
          ) : (
            <button
              type="button"
              className={`cricket-cart-btn${isInCart ? ' active' : ''}`}
              onClick={(e) => onAddToCart?.(e, product.id)}
              aria-label={`Add ${product.name} to cart`}
              aria-pressed={isInCart}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(CricketProductCard);
