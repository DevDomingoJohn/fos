import { Link } from 'react-router-dom'
import { formatCurrency } from '../../lib/format.js'
import DishImage from '../ui/DishImage.jsx'
import Icon from '../ui/Icon.jsx'

export default function DishCard({ dish, index }) {
  return (
    <Link to={`/menu/${dish.id}`} className="group flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line/20">
        <DishImage
          src={dish.image}
          alt={dish.name}
          name={dish.name}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-ink/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-paper backdrop-blur-sm">
          {typeof index === 'number' ? `${String(index + 1).padStart(2, '0')} · ` : ''}
          {dish.category}
        </span>
        {!dish.available && (
          <span className="absolute inset-0 grid place-items-center bg-paper/55 backdrop-blur-[1px]">
            <span className="rounded-full border border-line-strong bg-paper px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
              Sold out
            </span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-[21px] font-medium leading-tight tracking-[-0.02em] text-ink">
            {dish.name}
          </h3>
          <span className="shrink-0 pt-1 font-mono text-[13px] text-ink">
            {formatCurrency(dish.price)}
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">
          {dish.description}
        </p>
        <div className="mt-auto flex items-center gap-3 pt-3 text-[10px] uppercase tracking-[0.13em] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`size-1.5 rounded-full ${dish.available ? 'bg-moss' : 'bg-chili'}`}
            />
            {dish.available ? `${dish.stock} left` : 'Unavailable'}
          </span>
          <span className="text-line-strong">/</span>
          <span className="inline-flex items-center gap-1">
            <Icon name="clock" size={12} />
            {dish.prepMinutes} min
          </span>
        </div>
      </div>
    </Link>
  )
}
