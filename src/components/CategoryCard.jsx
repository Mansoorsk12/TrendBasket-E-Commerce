export default function CategoryCard({ category, isActive = false, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(category.name)}
      className={isActive ? 'category-card category-card-active' : 'category-card'}
    >
      <div className="category-card-media">
        <img
          src={category.image}
          alt={category.name}
          className="category-card-img-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="category-card-body">
        <div className="category-card-title">{category.name}</div>
        <p className="category-card-desc tabular-nums">{category.description}</p>
      </div>
    </button>
  );
}
