'use client';

import React, { useState } from 'react';
import { ShoppingBag, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useNotificationStore } from '../store/useNotificationStore';

const STORES = [
  { id: 'store_A', name: 'Downtown Kitchen (Store A)' },
  { id: 'store_B', name: 'Uptown Bistro (Store B)' },
  { id: 'store_C', name: 'Express Cafe (Store C)' },
];

const AVAILABLE_ITEMS = [
  { id: 'item_1', name: 'Classic Burger', price: 10.0 },
  { id: 'item_2', name: 'Pepperoni Pizza', price: 15.5 },
  { id: 'item_3', name: 'French Fries', price: 8.0 },
  { id: 'item_4', name: 'Coca Cola', price: 4.5 },
  { id: 'item_5', name: 'Caesar Salad', price: 12.0 },
];

interface FormItem {
  item_id: string;
  name: string;
  price: number;
  qty: number;
}

export default function CreateOrderForm() {
  const [storeId, setStoreId] = useState('store_A');
  const [selectedItemId, setSelectedItemId] = useState('item_1');
  const [quantity, setQuantity] = useState(1);
  const [itemsList, setItemsList] = useState<FormItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const addNotification = useNotificationStore((state) => state.addNotification);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    const item = AVAILABLE_ITEMS.find((i) => i.id === selectedItemId);
    if (!item) return;

    const existingIndex = itemsList.findIndex((i) => i.item_id === selectedItemId);
    if (existingIndex > -1) {
      const updatedList = [...itemsList];
      updatedList[existingIndex].qty += quantity;
      setItemsList(updatedList);
    } else {
      setItemsList([
        ...itemsList,
        {
          item_id: selectedItemId,
          name: item.name,
          price: item.price,
          qty: quantity,
        },
      ]);
    }

    setQuantity(1);
  };

  const handleRemoveItem = (itemId: string) => {
    setItemsList(itemsList.filter((i) => i.item_id !== itemId));
  };

  const calculateTotal = () => {
    return itemsList.reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (itemsList.length === 0) {
      setErrorMsg('Please add at least one item to the order.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        store_id: storeId,
        items: itemsList.map((i) => ({
          item_id: i.item_id,
          qty: i.qty,
        })),
      };

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'Failed to create order');
      }

      setSuccessMsg(`Order created successfully! ID: ${resData.data.id}`);
      addNotification(`Order placed for ${storeId} ($${resData.data.total_amount.toFixed(2)})`, 'success');
      setItemsList([]);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error.message || 'An error occurred while creating order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card-container">
      <h2 className="card-title">
        <ShoppingBag size={20} className="title-icon" /> Create New Order
      </h2>

      {successMsg && (
        <div className="alert-box alert-success">
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="alert-box alert-error">
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-layout">
        <div className="form-group">
          <label className="form-label">Select Store</label>
          <select
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            className="form-select"
          >
            {STORES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="item-builder-panel">
          <h3 className="section-subtitle">Add Items</h3>
          <div className="item-builder-grid">
            <div className="form-group">
              <label className="form-label">Item</label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="form-select"
              >
                {AVAILABLE_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (${item.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Qty</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="form-input"
              />
            </div>

            <button type="button" onClick={handleAddItem} className="btn btn-secondary btn-icon-only">
              <Plus size={16} /> Add
            </button>
          </div>
        </div>

        <div className="items-list-container">
          <h3 className="section-subtitle">Order Items</h3>
          {itemsList.length === 0 ? (
            <div className="empty-state-box">
              <p>No items added yet. Use the selector above to add items to your cart.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                    <th style={{ width: '50px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsList.map((item) => (
                    <tr key={item.item_id}>
                      <td>{item.name}</td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>{item.qty}</td>
                      <td>${(item.price * item.qty).toFixed(2)}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.item_id)}
                          className="btn-danger-icon"
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="form-footer">
          <div className="total-display">
            <span>Order Total:</span>
            <span className="total-amount">${calculateTotal().toFixed(2)}</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || itemsList.length === 0}
            className="btn btn-primary btn-block"
          >
            {isSubmitting ? 'Submitting Order...' : 'Submit Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
