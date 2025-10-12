interface FloatingCTAProps {
  isMenuOpen: boolean;
  onBookConsultation: (e: React.MouseEvent) => void;
}

export function FloatingCTA({ isMenuOpen, onBookConsultation }: FloatingCTAProps) {
  if (isMenuOpen) return null;

  return (
    <button
      onClick={onBookConsultation}
      className="fixed bottom-6 right-6 md:hidden z-40 px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
      data-testid="cta-book-fab"
      aria-label="Book consultation"
    >
      Book
    </button>
  );
}
