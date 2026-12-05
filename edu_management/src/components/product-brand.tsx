import { GraduationCap } from "lucide-react";

export function ProductBrand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand product-brand">
      <span className="school-mark">
        <GraduationCap size={25} />
      </span>
      {!compact && (
        <span className="product-brand-text">
          <strong>Edu-Management</strong>
          <small>System</small>
        </span>
      )}
    </span>
  );
}
