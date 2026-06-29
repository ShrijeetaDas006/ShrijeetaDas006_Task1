import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { API } from '../../context/AuthContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 'base', label: 'Choose Base', desc: 'Pick your pizza foundation', icon: '🫓' },
  { id: 'sauce', label: 'Pick Sauce', desc: 'Select your favorite sauce', icon: '🍅' },
  { id: 'cheese', label: 'Select Cheese', desc: 'Choose your cheese type', icon: '🧀' },
  { id: 'veggies', label: 'Add Veggies', desc: 'Select toppings (optional)', icon: '🥬', multi: true },
  { id: 'confirm', label: 'Review & Pay', desc: 'Confirm and checkout', icon: '💳' },
];

const PizzaBuilder = () => {
  const [step, setStep] = useState(0);
  const [ingredients, setIngredients] = useState({ bases: [], sauces: [], cheeses: [], veggies: [], meats: [] });
  const [selected, setSelected] = useState({ base: null, sauce: null, cheese: null, veggies: [], meats: [] });
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        const res = await API.get('/inventory/ingredients');
        setIngredients(res.data);
        if (user?.address) setDeliveryAddress(user.address);
      } catch { toast.error('Failed to load ingredients.'); }
      finally { setLoading(false); }
    };
    fetchIngredients();
  }, [user]);

  const totalPrice = () => {
    let t = 0;
    if (selected.base) t += selected.base.price;
    if (selected.sauce) t += selected.sauce.price;
    if (selected.cheese) t += selected.cheese.price;
    selected.veggies.forEach(v => t += v.price);
    selected.meats.forEach(m => t += m.price);
    return t;
  };

  const toggleMulti = (item, type) => {
    const list = selected[type];
    const exists = list.find(i => i._id === item._id);
    setSelected({ ...selected, [type]: exists ? list.filter(i => i._id !== item._id) : [...list, item] });
  };

  const canProceed = () => {
    if (step === 0) return !!selected.base;
    if (step === 1) return !!selected.sauce;
    if (step === 2) return !!selected.cheese;
    if (step === 3) return true; // veggies optional
    if (step === 4) return !!deliveryAddress;
    return true;
  };

  const handlePayment = async () => {
    if (!deliveryAddress) { toast.error('Please enter your delivery address.'); return; }
    setPaymentLoading(true);
    try {
      // Create order
      const orderRes = await API.post('/orders/create-payment', {
        base: selected.base._id,
        sauce: selected.sauce._id,
        cheese: selected.cheese._id,
        veggies: selected.veggies.map(v => v._id),
        meats: selected.meats.map(m => m._id),
        deliveryAddress,
        specialInstructions,
      });
      const { orderId, razorpayOrderId, amount, keyId } = orderRes.data;

      // Try Razorpay if configured
      if (keyId && keyId !== 'rzp_test_your_key_id' && window.Razorpay) {
        const options = {
          key: keyId,
          amount,
          currency: 'INR',
          name: 'PizzaCraft',
          description: 'Custom Pizza Order',
          order_id: razorpayOrderId,
          handler: async (response) => {
            try {
              await API.post('/orders/verify-payment', {
                orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              });
              toast.success('🎉 Order placed successfully!');
              navigate('/orders');
            } catch { toast.error('Payment verification failed.'); }
          },
          prefill: { name: user?.name, email: user?.email, contact: user?.phone },
          theme: { color: '#e63946' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        setPaymentLoading(false);
        return;
      }

      // Dummy payment for local dev
      const confirmDummy = window.confirm(
        `🍕 PizzaCraft - Test Payment\n\nOrder Total: ₹${totalPrice()}\n\nClick OK to simulate a successful payment.\n(This is test mode - no real money is charged)`
      );
      if (confirmDummy) {
        await API.post('/orders/verify-payment', { orderId, isDummy: true });
        toast.success('🎉 Order placed successfully!');
        navigate('/orders');
      } else {
        toast('Payment cancelled.');
        setPaymentLoading(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed.');
      setPaymentLoading(false);
    }
  };

  const renderStepContent = () => {
    if (loading) return <div className="loading">⏳ Loading ingredients...</div>;

    const currentStep = STEPS[step];

    if (currentStep.id === 'base') return renderGrid(ingredients.bases, 'base', false);
    if (currentStep.id === 'sauce') return renderGrid(ingredients.sauces, 'sauce', false);
    if (currentStep.id === 'cheese') return renderGrid(ingredients.cheeses, 'cheese', false);
    if (currentStep.id === 'veggies') {
      return (
        <div>
          {renderGrid(ingredients.veggies, 'veggies', true)}
          <div style={{ padding: '0 28px 16px', borderTop: '1px solid #eee', marginTop: 8 }}>
            <h4 style={{ margin: '16px 0 12px', color: '#6b7280', fontSize: '0.875rem' }}>🍖 Add Meat Toppings (Optional)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 14 }}>
              {ingredients.meats.map(item => renderIngredientCard(item, 'meats', true))}
            </div>
          </div>
        </div>
      );
    }
    if (currentStep.id === 'confirm') return renderConfirm();
    return null;
  };

  const renderIngredientCard = (item, type, multi) => {
    const isSelected = multi
      ? selected[type].some(i => i._id === item._id)
      : selected[type]?._id === item._id;
    return (
      <div key={item._id}
        className={`ingredient-card${isSelected ? ' selected' : ''}`}
        onClick={() => multi ? toggleMulti(item, type) : setSelected({ ...selected, [type]: item })}
      >
        {isSelected && <div className="checkmark">✓</div>}
        <span className="ing-emoji">{item.image || '🍕'}</span>
        <div className="ing-name">{item.name}</div>
        <div className="ing-price">+₹{item.price}</div>
        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: 4 }}>{item.description}</div>
      </div>
    );
  };

  const renderGrid = (items, type, multi) => (
    <div className="ingredients-grid">
      {items.map(item => renderIngredientCard(item, type, multi))}
    </div>
  );

  const renderConfirm = () => (
    <div style={{ padding: 28 }}>
      <h3 style={{ marginBottom: 20, color: '#1a1a2e' }}>Review Your Pizza</h3>
      {[
        { label: 'Base', item: selected.base },
        { label: 'Sauce', item: selected.sauce },
        { label: 'Cheese', item: selected.cheese },
      ].map(({ label, item }) => item && (
        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
          <div><span style={{ fontSize: '0.8rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>{label}</span><span style={{ fontWeight: 600 }}>{item.image} {item.name}</span></div>
          <span style={{ fontWeight: 700, color: '#e63946' }}>₹{item.price}</span>
        </div>
      ))}
      {selected.veggies.length > 0 && (
        <div style={{ padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
          <span style={{ fontSize: '0.8rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Veggies</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {selected.veggies.map(v => <span key={v._id} className="tag">{v.image} {v.name} (+₹{v.price})</span>)}
          </div>
        </div>
      )}
      {selected.meats.length > 0 && (
        <div style={{ padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
          <span style={{ fontSize: '0.8rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Meats</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {selected.meats.map(m => <span key={m._id} className="tag">{m.image} {m.name} (+₹{m.price})</span>)}
          </div>
        </div>
      )}
      <div style={{ marginTop: 24 }}>
        <label style={{ display: 'block', fontWeight: 600, marginBottom: 8, fontSize: '0.95rem' }}>Delivery Address *</label>
        <input value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)}
          placeholder="Enter full delivery address" required
          style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.95rem', fontFamily: 'Inter, sans-serif', marginBottom: 16 }} />
        <label style={{ display: 'block', fontWeight: 600, marginBottom: 8, fontSize: '0.95rem' }}>Special Instructions</label>
        <input value={specialInstructions} onChange={e => setSpecialInstructions(e.target.value)}
          placeholder="e.g. Extra spicy, less salt"
          style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.95rem', fontFamily: 'Inter, sans-serif' }} />
      </div>
    </div>
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <h1>🍕 Build Your Pizza</h1>
          <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Step {step + 1} of {STEPS.length}</span>
        </div>
        <div className="page-content">
          <div className="builder-wrapper">
            <div>
              <div className="steps-container">
                <div className="step-header">
                  <div className="step-progress" style={{ marginBottom: 16 }}>
                    {STEPS.map((s, i) => (
                      <div key={i} className={`step-dot${i < step ? ' done' : i === step ? ' active' : ''}`} />
                    ))}
                  </div>
                  <h2>{STEPS[step].icon} {STEPS[step].label}</h2>
                  <p>{STEPS[step].desc}</p>
                </div>
                {renderStepContent()}
                <div className="step-actions">
                  <button className="btn btn-outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>← Back</button>
                  {step < STEPS.length - 1 ? (
                    <button className="btn btn-red" onClick={() => setStep(s => s + 1)} disabled={!canProceed()}>Next →</button>
                  ) : (
                    <button className="btn btn-red" onClick={handlePayment} disabled={paymentLoading || !deliveryAddress}>
                      {paymentLoading ? '⏳ Processing...' : `💳 Pay ₹${totalPrice()}`}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="order-summary">
              <h3>Your Pizza</h3>
              <div style={{ fontSize: '4rem', textAlign: 'center', margin: '16px 0' }}>🍕</div>
              {[
                { label: 'Base', val: selected.base },
                { label: 'Sauce', val: selected.sauce },
                { label: 'Cheese', val: selected.cheese },
              ].map(({ label, val }) => (
                <div key={label} className="summary-item">
                  <span className="label">{label}</span>
                  <span className="value">{val ? `${val.image} ${val.name}` : <span style={{ color: '#d1d5db' }}>Not selected</span>}</span>
                </div>
              ))}
              {selected.veggies.length > 0 && (
                <div className="summary-item" style={{ flexDirection: 'column', gap: 4 }}>
                  <span className="label">Veggies</span>
                  <div>{selected.veggies.map(v => <span key={v._id} className="tag" style={{ fontSize: '0.75rem' }}>{v.image} {v.name}</span>)}</div>
                </div>
              )}
              {selected.meats.length > 0 && (
                <div className="summary-item" style={{ flexDirection: 'column', gap: 4 }}>
                  <span className="label">Meats</span>
                  <div>{selected.meats.map(m => <span key={m._id} className="tag" style={{ fontSize: '0.75rem' }}>{m.image} {m.name}</span>)}</div>
                </div>
              )}
              <div className="summary-total">
                <span className="total-label">Total</span>
                <span className="total-price">₹{totalPrice()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PizzaBuilder;
