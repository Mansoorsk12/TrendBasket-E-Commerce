import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';
import ProductVisual from './ProductVisual';

export default function CartItem({ item }) {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart();
  const lineSubtotal = formatINR(item.price * item.quantity);

  return (
    <article className="cart-item">
      <div className="cart-item-media">
        <ProductVisual
          image={item.image}
          visualType={item.visualType}
          alt={item.name}
          className="cart-item-img"
          contain={item.source === 'huggingface'}
        />
      </div>

      <div className="cart-item-info">
        <span className="cart-item-category">{item.category}</span>
        <h3 className="cart-item-name">{item.name}</h3>
        <span className="cart-item-unit-price tabular-nums">
          {formatINR(item.price)} each
        </span>
      </div>

      <div className="cart-item-controls">
        <div className="qty-control" aria-label={`Quantity for ${item.name}`}>
          <button
            type="button"
            className="qty-btn"
            aria-label={`Decrease quantity of ${item.name}`}
            disabled={item.quantity <= 1}
            onClick={() => decreaseQuantity(item.id)}
          >
            -
          </button>
          <span className="qty-value tabular-nums">{item.quantity}</span>
          <button
            type="button"
            className="qty-btn"
            aria-label={`Increase quantity of ${item.name}`}
            onClick={() => increaseQuantity(item.id)}
          >
            +
          </button>
        </div>

        <span className="cart-item-subtotal tabular-nums">{lineSubtotal}</span>

        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          onClick={() => removeFromCart(item.id)}
        >
          Remove
        </button>
      </div>
    </article>
  );
}
