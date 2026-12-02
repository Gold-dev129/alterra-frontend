import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowLeft, Hexagon, Loader2, Minus, Plus, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { products, addToCart, loading, setIsCartOpen } = useProducts();
    const [quantity, setQuantity] = useState(1);
    const [selectedImageIdx, setSelectedImageIdx] = useState(0);
    const [selectedSize, setSelectedSize] = useState('M');
    const [selectedColor, setSelectedColor] = useState('Black');
    const [selectedWaist, setSelectedWaist] = useState('');
    const [customNote, setCustomNote] = useState('');
    const [showSizeChart, setShowSizeChart] = useState(false);
    const [selectedHeight, setSelectedHeight] = useState('');
    const [heightError, setHeightError] = useState(false);

    const product = products.find(p => p._id === id);

    const isPant = product ? (product.isPant || product.description?.includes('[isPant]') || product.description?.includes('[type:pant]') || product.name?.toLowerCase().includes('pant') || product.name?.toLowerCase().includes('trouser')) : false;

    const handleAddToCart = () => {
        if (isPant && !selectedHeight.trim()) {
            setHeightError(true);
            window.alert('Please enter your height before adding to bag.');
            return;
        }
        setHeightError(false);
        const effectiveWaist = (product?.waistOptions && product.waistOptions.length > 0)
            ? (selectedWaist || product.waistOptions[0])
            : '';
        for (let i = 0; i < quantity; i++) {
            addToCart(product, {
                size: selectedSize,
                color: selectedColor,
                waist: effectiveWaist,
                customNote: customNote,
                height: selectedHeight
            });
        }
    };

    const handleBuyNow = () => {
        if (isPant && !selectedHeight.trim()) {
            setHeightError(true);
            window.alert('Please enter your height before buying.');
            return;
        }
        setHeightError(false);
        const effectiveWaist = (product?.waistOptions && product.waistOptions.length > 0)
            ? (selectedWaist || product.waistOptions[0])
            : '';
        for (let i = 0; i < quantity; i++) {
            addToCart(product, {
                size: selectedSize,
                color: selectedColor,
                waist: effectiveWaist,
                customNote: customNote,
                height: selectedHeight
            });
        }
        setIsCartOpen(false);
        navigate('/checkout');
    };

    const sizeChartData = product?.sizeChart && product.sizeChart.length > 0 ? product.sizeChart : [
        { label: 'Small (S)', chest: '36', waist: '30', length: '26.5', sleeve: '22.5' },
        { label: 'Medium (M)', chest: '40', waist: '32', length: '27', sleeve: '24' },
        { label: 'Large (L)', chest: '43', waist: '34', length: '28.5', sleeve: '25' },
        { label: 'X-Large (XL)', chest: '47', waist: '38', length: '30', sleeve: '26' },
        { label: 'XX-Large (XXL)', chest: '51', waist: '42', length: '31', sleeve: '27' }
    ];

    const columns = Array.from(new Set(
        sizeChartData.flatMap(row => Object.keys(row))
    )).filter(k => k !== '_id' && k !== 'id');

    const labelCol = columns.includes('label') ? 'label' : (columns.includes('s') ? 's' : columns[0]);

    const sortedColumns = [];
    if (labelCol) sortedColumns.push(labelCol);
    columns.forEach(k => {
        if (k !== labelCol) sortedColumns.push(k);
    });

    const getHeaderLabel = (key) => {
        if (key === 'label' || key === 's') return 'Size';
        const labelsWithUnit = {
            chest: 'Chest (in)',
            waist: 'Waist (in)',
            length: 'Length (in)',
            sleeve: 'Sleeve (in)',
            c: 'Chest (in)',
            l: 'Length (in)',
            v: 'Sleeve (in)'
        };
        if (labelsWithUnit[key]) return labelsWithUnit[key];
        return key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ');
    };

    // Default sizes for selection
    const sizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];
    // Default colors if product doesn't have any
    const defaultColors = ['Black', 'White'];
    const availableColors = (product?.colors && product.colors.length > 0) ? product.colors : defaultColors;

    useEffect(() => {
        if (product?.name) {
            document.title = product.name;
        }
        return () => {
            document.title = 'ALTERRA STUDIO';
        };
    }, [product]);

    useEffect(() => {
        if (product && availableColors.length > 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSelectedColor(availableColors[0]);
        }
        if (product && product.waistOptions && product.waistOptions.length > 0) {
            setSelectedWaist(product.waistOptions[0]);
        }
    }, [product, availableColors]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <h2 className="text-3xl font-serif text-slate-900 mb-6 italic">Product not found.</h2>
                    <button
                        onClick={() => navigate('/')}
                        className="btn-premium flex items-center gap-2 mx-auto"
                    >
                        <ArrowLeft className="w-4 h-4" /> Return to Shop
                    </button>
                </div>
            </div>
        );
    }

    const productImages = product.images && product.images.length > 0
        ? product.images.map(img => ({ url: `${img.replace(/\\/g, '/')}`, type: 'product' }))
        : [{ url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=1974&auto=format&fit=crop', type: 'product' }];

    const modelImages = product.modelImages && product.modelImages.length > 0
        ? product.modelImages.map(img => ({ url: `${img.replace(/\\/g, '/')}`, type: 'model' }))
        : [];

    const displayImages = [...productImages, ...modelImages];

    return (
        <div className="min-h-screen pt-32 pb-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <button
                    onClick={() => navigate('/products')}
                    className="mb-12 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Collection
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-24 items-start">
                    {/* Media Gallery */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-7 space-y-6"
                    >
                        <div className="bg-transparent overflow-hidden aspect-[4/5] relative group">
                            {product.isSoldOut && (
                                <span className="absolute top-6 left-6 bg-red-600 text-white text-[11px] font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-md z-10">
                                    OUT OF STOCK
                                </span>
                            )}
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={selectedImageIdx}
                                    src={displayImages[selectedImageIdx]?.url}
                                    alt={product.name}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.4 }}
                                    className="w-full h-full object-contain object-center"
                                />
                            </AnimatePresence>

                            {displayImages[selectedImageIdx]?.type === 'model' && (
                                <span className="absolute top-6 right-6 bg-slate-900/80 backdrop-blur-sm text-white text-[9px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest z-10">
                                    Model View
                                </span>
                            )}

                            {displayImages.length > 1 && (
                                <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
                                    {displayImages.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedImageIdx(i)}
                                            className={`w-2 h-2 rounded-full transition-all ${selectedImageIdx === i ? 'bg-slate-900 w-8' : 'bg-slate-300'}`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {displayImages.length > 1 && (
                            <div className="grid grid-cols-5 gap-4">
                                {displayImages.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setSelectedImageIdx(i)}
                                        className={`aspect-[3/4] rounded-2xl bg-transparent border-2 cursor-pointer transition-all overflow-hidden ${selectedImageIdx === i ? 'border-slate-900' : 'border-transparent hover:border-slate-200'}`}
                                    >
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* Content Section */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-5 space-y-8"
                    >
                        <div className="space-y-8">
                            <h1 className="text-4xl sm:text-6xl font-serif text-slate-900 italic leading-tight uppercase tracking-tight">{product.name}</h1>

                            {/* Selections Section */}
                            <div className="space-y-8 py-2">
                                {/* Size Selection */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Select Size</p>
                                        <button 
                                            onClick={() => setShowSizeChart(true)}
                                            className="text-[10px] font-bold uppercase tracking-widest text-slate-900 border-b-2 border-slate-900 pb-0.5 hover:text-slate-500 hover:border-slate-500 transition-all text-right"
                                        >
                                            Size Guide for {product.name}
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {sizes.map(size => (
                                            <button
                                                key={size}
                                                onClick={() => setSelectedSize(size)}
                                                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center font-bold text-xs transition-all ${selectedSize === size ? 'border-slate-900 bg-slate-900 text-white shadow-lg' : 'border-slate-100 hover:border-slate-200 text-slate-600'}`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Color Selection */}
                                <div className="space-y-4">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Select Production Color</p>
                                    <div className="flex flex-wrap gap-3">
                                        {availableColors.map((color, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSelectedColor(color)}
                                                className={`group flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${selectedColor === color ? 'border-slate-900 bg-slate-900 text-white shadow-lg' : 'border-slate-100 hover:border-slate-200 text-slate-600 bg-white'}`}
                                            >
                                                <div
                                                    className="w-4 h-4 rounded-full border border-white/20 shadow-inner"
                                                    style={{ backgroundColor: color.replace(/\s+/g, '').toLowerCase() }}
                                                />
                                                <span className="text-xs font-bold uppercase tracking-tight">{color}</span>
                                            </button>
                                        ))}
                                    </div>
                                    <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Selected Color:</span>
                                        <span className="text-xs font-black uppercase text-slate-900 bg-white px-3 py-1 rounded-lg shadow-sm border border-slate-100">{selectedColor}</span>
                                    </div>
                                </div>

                                {/* Waist Selection */}
                                {product.waistOptions && product.waistOptions.length > 0 && (
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Select Waist Style</p>
                                        <div className="flex flex-wrap gap-3">
                                            {product.waistOptions.map((waist, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => setSelectedWaist(waist)}
                                                    className={`group flex items-center gap-2 px-6 py-3 rounded-xl border-2 transition-all ${selectedWaist === waist ? 'border-slate-900 bg-slate-900 text-white shadow-lg' : 'border-slate-100 hover:border-slate-200 text-slate-600 bg-white'}`}
                                                >
                                                    <span className="text-xs font-bold uppercase tracking-tight">{waist.toLowerCase().includes('waist') ? waist : `${waist} Waist`}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Height Selection for Pants */}
                                {isPant && (
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                                            What is your height? <span className="text-red-500">*</span>
                                        </p>
                                        <input
                                            type="text"
                                            value={selectedHeight}
                                            onChange={(e) => {
                                                setSelectedHeight(e.target.value);
                                                if (e.target.value.trim()) setHeightError(false);
                                            }}
                                            placeholder="e.g. 5ft 9in, 180cm, 6ft"
                                            className={`input-standard py-4 text-sm rounded-2xl w-full transition-colors ${
                                                heightError 
                                                    ? 'bg-red-50 border-red-300 focus:bg-white' 
                                                    : 'bg-slate-50 border-transparent focus:bg-white'
                                            }`}
                                        />
                                        {heightError && (
                                            <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider">
                                                Height is required for pants
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Custom Note */}
                                <div className="space-y-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Custom Notes (Optional)</p>
                                    <textarea
                                        value={customNote}
                                        onChange={(e) => setCustomNote(e.target.value)}
                                        placeholder="Add special instructions or preferences..."
                                        className="input-standard min-h-[80px] py-4 text-sm bg-slate-50 border-transparent focus:bg-white rounded-2xl"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pt-4 border-t border-slate-50">
                                <p className="text-3xl text-slate-900 font-bold">₦{product.price.toFixed(2)}</p>
                                <span className="text-xs font-bold px-3 py-1 bg-slate-50 rounded-full border border-slate-100 uppercase tracking-widest text-slate-400">In Stock</span>
                            </div>
                        </div>

                        <div className="prose prose-slate max-w-none">
                            <p className="text-slate-500 leading-relaxed text-lg italic">
                                "{(product.description || '').replace(/\[isPant\]/g, '').replace(/\[type:pant\]/g, '').trim()}"
                            </p>
                        </div>

                        {/* Care Instructions */}
                        <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 space-y-2">
                            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-900">
                                <ShieldCheck className="w-4 h-4 text-slate-400" /> Care Instructions
                            </div>
                            <p className="text-xs text-slate-500 font-medium">100% Cotton</p>
                            <p className="text-xs text-slate-400 italic">Do not bleach • Cold wash only • Iron inside out</p>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-slate-100">
                            <div className="flex items-center gap-6">
                                {product.isSoldOut ? (
                                    <button
                                        disabled
                                        className="w-full bg-red-600 text-white rounded-full h-16 flex items-center justify-center gap-3 uppercase tracking-widest text-sm font-black shadow-xl"
                                    >
                                        OUT OF STOCK
                                    </button>
                                ) : (
                                    <div className="flex flex-col gap-4 w-full">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center border-2 border-slate-100 rounded-2xl p-2 h-16 bg-slate-50/30 shrink-0">
                                                <button
                                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                                    className="w-12 h-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                                                >
                                                    <Minus className="w-5 h-5" />
                                                </button>
                                                <span className="w-12 text-center text-lg font-bold text-slate-900">{quantity}</span>
                                                <button
                                                    onClick={() => setQuantity(q => q + 1)}
                                                    className="w-12 h-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                                                >
                                                    <Plus className="w-5 h-5" />
                                                </button>
                                            </div>

                                            <button
                                                onClick={handleAddToCart}
                                                className="flex-grow btn-premium h-16 flex items-center justify-center gap-3 uppercase tracking-widest text-sm shadow-xl shadow-slate-200"
                                            >
                                                <ShoppingBag className="w-5 h-5" />
                                                Add to Bag
                                            </button>
                                        </div>

                                        <button
                                            onClick={handleBuyNow}
                                            className="w-full bg-slate-900 text-white rounded-2xl h-16 flex items-center justify-center gap-3 uppercase tracking-widest text-sm font-black shadow-xl hover:bg-slate-800 transition-colors"
                                        >
                                            Buy Now
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-10">
                            <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                <h3 className="font-serif font-bold italic text-slate-900 mb-1 text-sm uppercase tracking-tighter">Tailored Fit</h3>
                                <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest leading-normal">Precision cut for a timeless silhouette.</p>
                            </div>
                            <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 text-sm italic">
                                <h3 className="font-serif font-bold italic text-slate-900 mb-1 uppercase tracking-tighter">Premium Fabric</h3>
                                <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest leading-normal">Selected materials for maximum comfort.</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Size Chart Modal */}
            <AnimatePresence>
                {showSizeChart && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSizeChart(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100"
                        >
                            <div className="bg-slate-900 p-8 text-white relative">
                                <h3 className="text-3xl font-serif italic font-bold">Size Guide for {product.name}</h3>
                                <button 
                                    onClick={() => setShowSizeChart(false)}
                                    className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-all text-white font-bold"
                                >
                                    ✕
                                </button>
                            </div>
                                                   <div className="p-8 overflow-x-auto max-h-[70vh]">
                                {product.sizeGuideImage ? (
                                    <div className="flex flex-col items-center">
                                        <img 
                                            src={product.sizeGuideImage.replace(/\\/g, '/')} 
                                            alt={`Size Guide for ${product.name}`} 
                                            className="max-h-[50vh] w-auto object-contain rounded-2xl border border-slate-100 mb-6 shadow-sm"
                                        />
                                    </div>
                                ) : (
                                    <table className="w-full text-left border-collapse min-w-[500px]">
                                        <thead>
                                            <tr className="border-b-2 border-slate-900">
                                                {sortedColumns.map((col) => (
                                                    <th 
                                                        key={col} 
                                                        className={`py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 ${col === labelCol ? '' : 'text-center'}`}
                                                    >
                                                        {getHeaderLabel(col)}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm">
                                            {sizeChartData.map((row, i) => (
                                                <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                                    {sortedColumns.map((col, colIdx) => (
                                                        <td 
                                                            key={col} 
                                                            className={`py-4 ${col === labelCol ? 'font-black text-slate-900 uppercase tracking-tighter' : `text-center ${colIdx % 2 === 1 ? 'font-bold text-slate-600 bg-slate-50/30' : 'font-medium text-slate-500'}`}`}
                                                        >
                                                            {row[col] || '--'}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                                
                                <div className="mt-8 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pro Tip:</p>
                                    <p className="text-xs text-slate-600 italic leading-relaxed">
                                        For an oversized/baggy fit, we recommend ordering one size up from your standard measurement.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
