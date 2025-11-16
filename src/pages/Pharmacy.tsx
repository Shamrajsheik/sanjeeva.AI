import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Pill, ShoppingCart, Clock, Package, Search, Filter,
  Plus, Minus, Star, Truck, Shield, AlertCircle,
  Heart, ChevronRight, X, Upload, CreditCard,
  MapPin, Calendar, CheckCircle, Info, Activity
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';

interface Medicine {
  id: string;
  name: string;
  genericName: string;
  dosage: string;
  manufacturer: string;
  category: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  quantity: number;
  inStock: boolean;
  prescription: boolean;
  rating: number;
  reviews: number;
  image: string;
  description: string;
  sideEffects?: string[];
  usage: string;
}

interface CartItem extends Medicine {
  cartQuantity: number;
}

export const Pharmacy: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const { toast } = useToast();

  // Enhanced mock data
  const medicines: Medicine[] = [
    {
      id: '1',
      name: 'Lisinopril',
      genericName: 'Lisinopril',
      dosage: '10mg - 30 tablets',
      manufacturer: 'MedPharm Inc.',
      category: 'Blood Pressure',
      price: 25.99,
      originalPrice: 35.99,
      discount: 28,
      quantity: 150,
      inStock: true,
      prescription: true,
      rating: 4.5,
      reviews: 234,
      image: 'https://via.placeholder.com/200',
      description: 'ACE inhibitor used to treat high blood pressure and heart failure.',
      sideEffects: ['Dizziness', 'Cough', 'Headache'],
      usage: 'Take once daily with or without food',
    },
    {
      id: '2',
      name: 'Metformin',
      genericName: 'Metformin HCl',
      dosage: '500mg - 60 tablets',
      manufacturer: 'HealthCare Plus',
      category: 'Diabetes',
      price: 15.99,
      originalPrice: 22.99,
      discount: 30,
      quantity: 200,
      inStock: true,
      prescription: true,
      rating: 4.8,
      reviews: 456,
      image: 'https://via.placeholder.com/200',
      description: 'Oral diabetes medicine that helps control blood sugar levels.',
      sideEffects: ['Nausea', 'Stomach upset', 'Diarrhea'],
      usage: 'Take twice daily with meals',
    },
    {
      id: '3',
      name: 'Aspirin',
      genericName: 'Acetylsalicylic Acid',
      dosage: '100mg - 100 tablets',
      manufacturer: 'Generic Pharma',
      category: 'Pain Relief',
      price: 8.99,
      quantity: 0,
      inStock: false,
      prescription: false,
      rating: 4.6,
      reviews: 789,
      image: 'https://via.placeholder.com/200',
      description: 'Pain reliever and fever reducer, also used for heart health.',
      usage: 'Take as directed by your doctor',
    },
    {
      id: '4',
      name: 'Vitamin D3',
      genericName: 'Cholecalciferol',
      dosage: '1000 IU - 90 softgels',
      manufacturer: 'NutriHealth',
      category: 'Vitamins',
      price: 12.99,
      quantity: 300,
      inStock: true,
      prescription: false,
      rating: 4.9,
      reviews: 567,
      image: 'https://via.placeholder.com/200',
      description: 'Essential vitamin for bone health and immune support.',
      usage: 'Take one softgel daily with food',
    },
    {
      id: '5',
      name: 'Amoxicillin',
      genericName: 'Amoxicillin',
      dosage: '500mg - 21 capsules',
      manufacturer: 'AntiBio Labs',
      category: 'Antibiotics',
      price: 18.99,
      quantity: 75,
      inStock: true,
      prescription: true,
      rating: 4.3,
      reviews: 123,
      image: 'https://via.placeholder.com/200',
      description: 'Antibiotic used to treat various bacterial infections.',
      sideEffects: ['Nausea', 'Diarrhea', 'Rash'],
      usage: 'Take three times daily for 7 days',
    },
    {
      id: '6',
      name: 'Omeprazole',
      genericName: 'Omeprazole',
      dosage: '20mg - 28 capsules',
      manufacturer: 'GastroHealth',
      category: 'Digestive',
      price: 22.99,
      originalPrice: 29.99,
      discount: 23,
      quantity: 120,
      inStock: true,
      prescription: false,
      rating: 4.7,
      reviews: 345,
      image: 'https://via.placeholder.com/200',
      description: 'Proton pump inhibitor for acid reflux and heartburn.',
      usage: 'Take once daily before breakfast',
    },
  ];

  const categories = [
    { id: 'all', label: 'All Products', icon: Package },
    { id: 'Blood Pressure', label: 'Blood Pressure', icon: Heart },
    { id: 'Diabetes', label: 'Diabetes', icon: Activity },
    { id: 'Pain Relief', label: 'Pain Relief', icon: Shield },
    { id: 'Vitamins', label: 'Vitamins', icon: Pill },
    { id: 'Antibiotics', label: 'Antibiotics', icon: Shield },
    { id: 'Digestive', label: 'Digestive', icon: Package },
  ];

  const filteredMedicines = medicines.filter(medicine => {
    const matchesSearch = medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          medicine.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          medicine.manufacturer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || medicine.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (medicine: Medicine) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === medicine.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === medicine.id
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...medicine, cartQuantity: 1 }];
    });
    toast.success('Added to cart', `${medicine.name} added to your cart`);
  };

  const updateQuantity = (id: string, change: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === id) {
          const newQuantity = item.cartQuantity + change;
          if (newQuantity <= 0) {
            toast.info('Removed from cart', `${item.name} removed from cart`);
            return null;
          }
          return { ...item, cartQuantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (id: string) => {
    const item = cart.find(item => item.id === id);
    setCart(prevCart => prevCart.filter(item => item.id !== id));
    if (item) {
      toast.info('Removed from cart', `${item.name} removed from cart`);
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.cartQuantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.cartQuantity, 0);
  };

  const handleCheckout = () => {
    setShowCheckout(true);
    setShowCart(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Header */}
      <div className="bg-surface dark:bg-surface-100 border-b border-surface-200 dark:border-surface-700 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Online Pharmacy</h1>
              <p className="text-text-secondary mt-1">Order medicines with doorstep delivery</p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                icon={<Upload className="h-5 w-5" />}
              >
                Upload Prescription
              </Button>
              <Button
                variant="primary"
                icon={<ShoppingCart className="h-5 w-5" />}
                onClick={() => setShowCart(true)}
                className="relative"
              >
                Cart
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-status-error text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                    {getTotalItems()}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 relative">
            <input
              type="text"
              placeholder="Search medicines by name, generic name, or manufacturer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
          </div>

          {/* Categories */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {categories.map(category => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedCategory === category.id
                      ? 'bg-brand text-brand-contrast'
                      : 'bg-surface-100 dark:bg-surface-200 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto p-6">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredMedicines.map((medicine) => (
            <motion.div key={medicine.id} variants={itemVariants}>
              <Card variant="interactive" hoverable className="h-full flex flex-col">
                <div className="p-4 flex-1 flex flex-col">
                  {/* Image */}
                  <div className="relative mb-4">
                    <div className="bg-surface-100 dark:bg-surface-200 rounded-lg p-4 h-40 flex items-center justify-center">
                      <Pill className="h-20 w-20 text-text-tertiary" />
                    </div>
                    {medicine.discount && (
                      <Badge variant="error" className="absolute top-2 right-2">
                        -{medicine.discount}%
                      </Badge>
                    )}
                    {medicine.prescription && (
                      <Badge variant="warning" className="absolute top-2 left-2">
                        Rx Required
                      </Badge>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-text-primary mb-1">{medicine.name}</h3>
                    <p className="text-sm text-text-secondary mb-1">{medicine.genericName}</p>
                    <p className="text-xs text-text-tertiary mb-2">{medicine.dosage}</p>
                    
                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-status-warning text-status-warning" />
                        <span className="text-sm font-medium">{medicine.rating}</span>
                      </div>
                      <span className="text-xs text-text-tertiary">({medicine.reviews} reviews)</span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-bold text-text-primary">
                        ${medicine.price.toFixed(2)}
                      </span>
                      {medicine.originalPrice && (
                        <span className="text-sm text-text-tertiary line-through">
                          ${medicine.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Stock Status */}
                    <div className="flex items-center gap-2 mb-4">
                      {medicine.inStock ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-status-success" />
                          <span className="text-sm text-status-success">In Stock</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-status-error" />
                          <span className="text-sm text-status-error">Out of Stock</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      disabled={!medicine.inStock}
                      onClick={() => addToCart(medicine)}
                      icon={<ShoppingCart className="h-4 w-4" />}
                    >
                      Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedMedicine(medicine)}
                      icon={<Info className="h-4 w-4" />}
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State */}
        {filteredMedicines.length === 0 && (
          <Card className="text-center py-12">
            <Package className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              No medicines found
            </h3>
            <p className="text-text-secondary">
              Try adjusting your search or filter criteria
            </p>
          </Card>
        )}

        {/* Features Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 text-center">
            <Truck className="h-12 w-12 text-brand mx-auto mb-4" />
            <h3 className="font-semibold text-text-primary mb-2">Free Delivery</h3>
            <p className="text-sm text-text-secondary">
              Free delivery on orders above $50
            </p>
          </Card>
          <Card className="p-6 text-center">
            <Shield className="h-12 w-12 text-status-success mx-auto mb-4" />
            <h3 className="font-semibold text-text-primary mb-2">100% Genuine</h3>
            <p className="text-sm text-text-secondary">
              All medicines are sourced from verified suppliers
            </p>
          </Card>
          <Card className="p-6 text-center">
            <Clock className="h-12 w-12 text-status-info mx-auto mb-4" />
            <h3 className="font-semibold text-text-primary mb-2">Express Delivery</h3>
            <p className="text-sm text-text-secondary">
              Get your medicines within 2-4 hours
            </p>
          </Card>
        </div>
      </div>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={() => setShowCart(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-surface dark:bg-surface-100 shadow-2xl z-50"
            >
              <div className="flex flex-col h-full">
                {/* Cart Header */}
                <div className="p-6 border-b border-surface-200 dark:border-surface-700">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-text-primary">Shopping Cart</h2>
                    <button
                      onClick={() => setShowCart(false)}
                      className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5 text-text-secondary" />
                    </button>
                  </div>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-6">
                  {cart.length === 0 ? (
                    <div className="text-center py-12">
                      <ShoppingCart className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
                      <p className="text-text-secondary">Your cart is empty</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map(item => (
                        <Card key={item.id} className="p-4">
                          <div className="flex gap-4">
                            <div className="bg-surface-100 dark:bg-surface-200 rounded-lg p-2 h-16 w-16 flex items-center justify-center">
                              <Pill className="h-8 w-8 text-text-tertiary" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-text-primary">{item.name}</h4>
                              <p className="text-sm text-text-secondary">{item.dosage}</p>
                              <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => updateQuantity(item.id, -1)}
                                    className="p-1 hover:bg-surface-100 dark:hover:bg-surface-200 rounded"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="font-medium w-8 text-center">
                                    {item.cartQuantity}
                                  </span>
                                  <button
                                    onClick={() => updateQuantity(item.id, 1)}
                                    className="p-1 hover:bg-surface-100 dark:hover:bg-surface-200 rounded"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="font-bold text-text-primary">
                                    ${(item.price * item.cartQuantity).toFixed(2)}
                                  </span>
                                  <button
                                    onClick={() => removeFromCart(item.id)}
                                    className="text-status-error hover:bg-status-error/10 p-1 rounded"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cart Footer */}
                {cart.length > 0 && (
                  <div className="p-6 border-t border-surface-200 dark:border-surface-700">
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-text-secondary">Subtotal</span>
                        <span className="font-medium">${getTotalPrice().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-secondary">Delivery</span>
                        <span className="font-medium text-status-success">Free</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between">
                        <span className="font-semibold text-text-primary">Total</span>
                        <span className="font-bold text-xl text-text-primary">
                          ${getTotalPrice().toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      fullWidth
                      icon={<CreditCard className="h-5 w-5" />}
                      onClick={handleCheckout}
                    >
                      Proceed to Checkout
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Medicine Details Modal */}
      {selectedMedicine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary">Medicine Details</h2>
              <button
                onClick={() => setSelectedMedicine(null)}
                className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-text-secondary" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg text-text-primary">{selectedMedicine.name}</h3>
                <p className="text-text-secondary">{selectedMedicine.genericName}</p>
              </div>

              <div>
                <h4 className="font-medium text-text-primary mb-2">Description</h4>
                <p className="text-sm text-text-secondary">{selectedMedicine.description}</p>
              </div>

              <div>
                <h4 className="font-medium text-text-primary mb-2">Usage</h4>
                <p className="text-sm text-text-secondary">{selectedMedicine.usage}</p>
              </div>

              {selectedMedicine.sideEffects && (
                <div>
                  <h4 className="font-medium text-text-primary mb-2">Possible Side Effects</h4>
                  <ul className="list-disc list-inside text-sm text-text-secondary">
                    {selectedMedicine.sideEffects.map((effect, index) => (
                      <li key={index}>{effect}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  variant="primary"
                  fullWidth
                  disabled={!selectedMedicine.inStock}
                  onClick={() => {
                    addToCart(selectedMedicine);
                    setSelectedMedicine(null);
                  }}
                  icon={<ShoppingCart className="h-5 w-5" />}
                >
                  Add to Cart
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setSelectedMedicine(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-md w-full"
          >
            <div className="text-center">
              <CheckCircle className="h-12 w-12 text-status-success mx-auto mb-4" />
              <h2 className="text-xl font-bold text-text-primary mb-2">Order Placed!</h2>
              <p className="text-text-secondary mb-6">
                Your order has been successfully placed and will be delivered within 2-4 hours.
              </p>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setShowCheckout(false);
                  setCart([]);
                  toast.success('Order confirmed', 'You will receive tracking details via SMS');
                }}
              >
                Continue Shopping
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};