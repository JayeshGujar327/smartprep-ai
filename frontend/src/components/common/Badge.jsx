export function Badge({
  children,
  variant = "blue",
  size = "md",
  icon: Icon,
  className = "",
  ...props
}) {
  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px] gap-1 font-semibold",
    md: "px-2.5 py-1 text-xs gap-1.5 font-bold",
    lg: "px-3 py-1.5 text-sm gap-2 font-bold",
  };

  const variantStyles = {
    blue: "bg-blue-50 text-blue-700 border-blue-200/80",
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    purple: "bg-violet-50 text-violet-700 border-violet-200/80",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    amber: "bg-amber-50 text-amber-800 border-amber-200/80",
    rose: "bg-rose-50 text-rose-700 border-rose-200/80",
    cyan: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    slate: "bg-slate-100 text-slate-700 border-slate-200/80",
  };

  return (
    <span
      className={`
        inline-flex items-center rounded-full border
        ${sizeStyles[size] || sizeStyles.md}
        ${variantStyles[variant] || variantStyles.blue}
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
}

export default Badge;
