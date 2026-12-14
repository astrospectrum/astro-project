interface WorldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function WorldButton({ children, className, ...props }: WorldButtonProps) {
  return (
    <button
      className={`px-6 py-2 transition-all duration-300 hover:opacity-80 active:scale-95 bg-(--btn-bg) ${className}`}
      style={{
        borderRadius: 'var(--btn-radius)',
        boxShadow: 'var(--btn-shadow)',
      }}
      {...props}
    >
      {children}
    </button>
  );
}