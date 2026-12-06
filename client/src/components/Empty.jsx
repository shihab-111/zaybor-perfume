import { Link } from 'react-router-dom';

export default function Empty({ title, body, actionLabel, actionTo, icon: Icon }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-sprout text-leaf-700">
          <Icon size={22} />
        </span>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {body && <p className="max-w-sm text-sm text-muted">{body}</p>}
      {actionTo && <Link to={actionTo} className="btn-primary mt-2">{actionLabel}</Link>}
    </div>
  );
}
