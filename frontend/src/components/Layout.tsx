interface LayoutProps {
  title?: string;
  children: React.ReactNode;
}

export default function Layout({ title, children }: LayoutProps) {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Optional Page Title */}
      {title && (
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      )}

      {/* Page Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
}
