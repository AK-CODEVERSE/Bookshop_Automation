import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ThemeProvider } from './context/ThemeContext';
import { UserRole, Book, User } from './types';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BookCatalogSection } from './components/BookCatalogSection';
import { MembershipPerksSection } from './components/MembershipPerksSection';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

// Modals
import { AuthModal } from './components/AuthModal';
import { RolePortalModal } from './components/RolePortalModal';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import { BookPreviewModal } from './components/BookPreviewModal';
import { DemandRequestModal } from './components/DemandRequestModal';
import { InvoiceModal } from './components/InvoiceModal';
import { GoogleDriveModal } from './components/GoogleDriveModal';

import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Info, X } from 'lucide-react';

const BookstoreApp: React.FC = () => {
  const { toastMessage, addToCart, currentUser, showToast } = useStore();

  // Modal States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authDefaultRole, setAuthDefaultRole] = useState<UserRole>('customer');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [previewBook, setPreviewBook] = useState<Book | null>(null);

  const [isDemandOpen, setIsDemandOpen] = useState(false);
  const [demandPrefill, setDemandPrefill] = useState<{ title?: string; author?: string; isbn?: string }>({});

  const [invoiceOrderId, setInvoiceOrderId] = useState<string | null>(null);
  const [isDriveOpen, setIsDriveOpen] = useState(false);

  // Pending cart item for unauthenticated / non-customer users
  const [pendingCartItem, setPendingCartItem] = useState<{
    book: Book;
    quantity: number;
    isBuyNow?: boolean;
  } | null>(null);

  const handleOpenAuth = (role: UserRole = 'customer', mode: 'login' | 'signup' = 'login') => {
    setAuthDefaultRole(role);
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleOpenDemand = (title = '', author = '', isbn = '') => {
    setDemandPrefill({ title, author, isbn });
    setIsDemandOpen(true);
  };

  // Add to cart with Customer ID authentication popup
  const handleAddToCartWithAuth = (book: Book, quantity = 1) => {
    if (currentUser && currentUser.role === 'customer') {
      addToCart(book, quantity);
    } else {
      // Trigger login / signup modal popup for Customer ID
      setPendingCartItem({ book, quantity, isBuyNow: false });
      handleOpenAuth('customer', 'login');
    }
  };

  // Buy now with Customer ID authentication popup
  const handleBuyNowWithAuth = (book: Book, quantity = 1) => {
    if (currentUser && currentUser.role === 'customer') {
      addToCart(book, quantity);
      setIsPortalOpen(false);
      setIsCartOpen(true);
    } else {
      // Trigger login / signup modal popup for Customer ID
      setPendingCartItem({ book, quantity, isBuyNow: true });
      handleOpenAuth('customer', 'login');
    }
  };

  const handleAuthSuccess = (user: User) => {
    if (pendingCartItem) {
      const { book, quantity, isBuyNow } = pendingCartItem;
      const res = addToCart(book, quantity);
      if (res.added > 0) {
        showToast(`Linked to Customer ID ${user.id}! Added ${res.added} copy/copies of "${book.title}" to your bag.`);
      }
      setPendingCartItem(null);
      if (isBuyNow) {
        setIsPortalOpen(false);
        setIsCartOpen(true);
      }
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950 transition-colors duration-200">
      {/* Top Global Navigation */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenPortal={() => setIsPortalOpen(true)}
        onOpenAuth={handleOpenAuth}
        onOpenDrive={() => setIsDriveOpen(true)}
      />

      {/* Main Page Sections with Smooth Scrolling */}
      <main>
        {/* Hero & Marketing Gala Banner */}
        <HeroSection
          onOpenCatalog={() => scrollToSection('catalog')}
          onOpenPortal={() => setIsPortalOpen(true)}
          onOpenAuth={() => handleOpenAuth('customer', 'login')}
        />

        {/* Real-time Book Catalog & Stock Availability */}
        <BookCatalogSection
          onOpenPreview={(book) => setPreviewBook(book)}
          onOpenDemandModal={handleOpenDemand}
          onAddToCart={handleAddToCartWithAuth}
          onBuyNow={handleBuyNowWithAuth}
          onOpenAuth={handleOpenAuth}
        />

        {/* Membership Perks & Customer ID Loyalty Points */}
        <MembershipPerksSection
          onOpenAuth={() => handleOpenAuth('customer', 'signup')}
          onOpenDemandModal={() => handleOpenDemand()}
        />

        {/* Community Reader Reviews & Verified Feedback */}
        <ReviewsSection onOpenPortal={() => setIsPortalOpen(true)} />

        {/* Operational FAQ Accordion */}
        <FaqSection />

        {/* Contact & Curatorial Inquiries */}
        <ContactSection />
      </main>

      {/* Literary Footer */}
      <Footer
        onOpenPortal={() => setIsPortalOpen(true)}
        onOpenAuth={(role) => handleOpenAuth(role, 'login')}
      />

      {/* Role-Based Authentication Modal (Supports Personal Email Login/Signup & Cart Linkage) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingCartItem(null);
        }}
        defaultRole={authDefaultRole}
        initialMode={authMode}
        pendingCartItem={pendingCartItem}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Dedicated Interactive Role Portal (POS, Intake, Dispatches, Sales Analytics) */}
      <RolePortalModal
        isOpen={isPortalOpen}
        onClose={() => setIsPortalOpen(false)}
        onOpenDemandModal={() => handleOpenDemand()}
        onOpenCheckout={() => {
          setIsPortalOpen(false);
          setIsCartOpen(true);
        }}
        onViewInvoice={(id) => setInvoiceOrderId(id)}
        onOpenAuth={() => handleOpenAuth('customer', 'login')}
        onOpenPreview={(book) => setPreviewBook(book)}
        onBuyNow={handleBuyNowWithAuth}
      />

      {/* Shopping Cart & Multi-Channel Checkout Modal (Card, UPI, Cash + Member Credits) */}
      <CartCheckoutModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onViewInvoice={(id) => setInvoiceOrderId(id)}
        onOpenAuth={handleOpenAuth}
        onOpenOrders={() => {
          setIsCartOpen(false);
          setIsPortalOpen(true);
        }}
      />

      {/* Book Reading Room & Excerpt Preview Modal */}
      <BookPreviewModal
        book={previewBook}
        onClose={() => setPreviewBook(null)}
        onOpenDemandModal={(title, author, isbn) => handleOpenDemand(title, author, isbn)}
        onAddToCart={handleAddToCartWithAuth}
        onBuyNow={handleBuyNowWithAuth}
        onOpenAuth={handleOpenAuth}
      />

      {/* Customer Out-of-Stock Demand Submission Modal */}
      <DemandRequestModal
        isOpen={isDemandOpen}
        onClose={() => setIsDemandOpen(false)}
        prefillTitle={demandPrefill.title}
        prefillAuthor={demandPrefill.author}
        prefillIsbn={demandPrefill.isbn}
      />

      {/* Printable Invoice & Official Receipt Modal */}
      <InvoiceModal
        orderId={invoiceOrderId}
        onClose={() => setInvoiceOrderId(null)}
      />

      {/* Google Drive Cloud Archive Modal */}
      <GoogleDriveModal
        isOpen={isDriveOpen}
        onClose={() => setIsDriveOpen(false)}
      />

      {/* Global Real-Time Toast Alerts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-amber-500/30 dark:border-amber-400/40 text-slate-900 dark:text-slate-100 shadow-2xl backdrop-blur-md flex items-center gap-3 text-xs"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 font-medium leading-relaxed">{toastMessage}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <StoreProvider>
        <BookstoreApp />
      </StoreProvider>
    </ThemeProvider>
  );
};

export default App;
