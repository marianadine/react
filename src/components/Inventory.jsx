import React, { useMemo, useState } from 'react';
import { Package, Search, Filter, Download, Pencil, Trash2, ChevronDown, Check, X as Close } from 'lucide-react';
import '../styles/inventory.css';

const initialInventoryData = [
  { id: 1, po: 'PO00123', description: 'Model A Units', quantity: 20, status: 'Inspecting', time: '09:54 AM' },
  { id: 2, po: 'PO00124', description: 'Model B Units', quantity: 14, status: 'Pending', time: '10:12 AM' },
  { id: 3, po: 'PO00125', description: 'Model C Units', quantity: 8, status: 'Ordered', time: '11:05 AM' },
  { id: 4, po: 'PO00126', description: 'Model D Units', quantity: 3, status: 'Received', time: '11:40 AM' },
  { id: 5, po: 'PO00127', description: 'Model E Units', quantity: 27, status: 'Inspecting', time: '12:30 PM' },
];

const filterStates = ['All', 'Inspecting', 'Pending', 'Ordered', 'Received', 'Delivered'];
const statusOptions = ['Inspecting', 'Pending', 'Ordered', 'Received', 'Delivered'];

const Inventory = () => {
  const [inventory, setInventory] = useState(initialInventoryData);
  const [query, setQuery] = useState('');
  const [filterIndex, setFilterIndex] = useState(0);
  const [editRowId, setEditRowId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    description: '',
    quantity: '',
    status: 'Pending',
  });

  const statusFilter = filterStates[filterIndex];

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesQuery = `${item.description} ${item.status}`.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [inventory, query, statusFilter]);

  const generateCsv = (rows) => {
    const header = ['PO Number', 'Item Description', 'Quantity', 'Status', 'Received Time'];
    const content = rows.map((row) => [row.po, row.description, row.quantity, row.status, row.time].join(','));
    return [header.join(','), ...content].join('\n');
  };

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    const csv = generateCsv(filteredInventory);
    downloadFile(csv, 'inventory-export.csv', 'text/csv;charset=utf-8;');
  };

  const handleExportPdf = () => {
    const htmlRows = filteredInventory
      .map((item) =>
        `<tr><td>${item.po}</td><td>${item.description}</td><td>${item.quantity}</td><td>${item.status}</td><td>${item.time}</td></tr>`
      )
      .join('');
    const html = `
      <html>
        <head>
          <title>Inventory Export</title>
          <style>table{width:100%;border-collapse:collapse;}td,th{border:1px solid #ccc;padding:8px;text-align:left;}</style>
        </head>
        <body>
          <h2>Inventory Export</h2>
          <table>
            <thead><tr><th>PO Number</th><th>Item Description</th><th>Quantity</th><th>Status</th><th>Received Time</th></tr></thead>
            <tbody>${htmlRows}</tbody>
          </table>
        </body>
      </html>`;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const handleAddProduct = () => {
    setShowAddModal(true);
  };

  const handleSubmitProduct = () => {
    if (!newProduct.description || !newProduct.quantity) {
      alert('Please fill in all fields');
      return;
    }
    const nextId = inventory.length ? Math.max(...inventory.map((item) => item.id)) + 1 : 1;
    setInventory([
      ...inventory,
      {
        id: nextId,
        po: `PO00${125 + nextId}`,
        description: newProduct.description,
        quantity: parseInt(newProduct.quantity),
        status: newProduct.status,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      },
    ]);
    setShowAddModal(false);
    setNewProduct({ description: '', quantity: '', status: 'Pending' });
  };

  const handleCancelModal = () => {
    setShowAddModal(false);
    setNewProduct({ description: '', quantity: '', status: 'Pending' });
  };

  const totalProducts = inventory.length;
  const totalQuantity = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const avgMonthly = Math.round(totalQuantity / 4);
  const inStock = inventory.filter((item) => item.status === 'Received').length;

  const toggleEditRow = (id) => {
    setEditRowId(editRowId === id ? null : id);
  };

  const handleSaveRow = () => {
    if (window.confirm('Save changes for this row?')) {
      setEditRowId(null);
    }
  };

  const cancelEdit = () => {
    setEditRowId(null);
  };

  const updateStatus = (id, status) => {
    setInventory((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const handleDeleteRow = (id) => {
    if (!window.confirm('Delete this product record?')) {
      return;
    }
    setInventory((prev) => prev.filter((item) => item.id !== id));
    if (editRowId === id) {
      setEditRowId(null);
    }
  };

  return (
    <div className="mainpage">
      <header className="inventory-header">
        <div className="title-group">
          <div className="title-with-icon">
            <Package size={28} />
            <h2>Inventory Management</h2>
          </div>
          <p className="desc">Stay on top of your tasks, manage inventory, and analytics!</p>
        </div>
      </header>

      <div className="inventory-actions">
        <div className="action-left">
          <h3 className="products-label">Products</h3>
          <button className="outline-btn" onClick={handleAddProduct}>
            Add Product
          </button>
        </div>

        <div className="action-buttons">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="text"
              placeholder="Search"
            />
          </div>

          <button className="outline-btn" onClick={() => setFilterIndex((prev) => (prev + 1) % filterStates.length)}>
            Filter ({statusFilter}) <Filter size={16} />
          </button>

          <button className="outline-btn" onClick={handleExportExcel}>
            Export Excel <Download size={16} />
          </button>
          <button className="outline-btn" onClick={handleExportPdf}>
            Export PDF <Download size={16} />
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Product</span>
          <span className="stat-value">{totalProducts}</span>
          <span className="stat-change positive">vs last month</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Quantity</span>
          <span className="stat-value">{totalQuantity}</span>
          <span className="stat-change positive">+8%</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">In Stock</span>
          <span className="stat-value">{inStock}</span>
          <span className="stat-change positive">+7%</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Avg. Monthly</span>
          <span className="stat-value">{avgMonthly}</span>
          <span className="stat-change positive">+5%</span>
        </div>
      </div>

      <div className="table-container">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>PO Number</th>
              <th>Item Description</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Received Time</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInventory.map((item) => (
              <tr key={item.id} className={editRowId === item.id ? 'editing-row' : ''}>
                <td>{item.po}</td>
                <td className="bold-text">{item.description}</td>
                <td>{item.quantity}</td>
                <td>
                  {editRowId === item.id ? (
                    <select
                      className="status-select"
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    item.status
                  )}
                </td>
                <td>{item.time}</td>
                <td className="actions-cell">
                  {editRowId === item.id ? (
                    <>
                      <button className="icon-btn-row" onClick={handleSaveRow}>
                        <Check size={18} />
                      </button>
                      <button className="icon-btn-row" onClick={cancelEdit}>
                        <Close size={18} />
                      </button>
                    </>
                  ) : (
                    <button className="icon-btn-row" onClick={() => toggleEditRow(item.id)}>
                      <Pencil size={18} />
                    </button>
                  )}
                  <button className="icon-btn-row" onClick={() => handleDeleteRow(item.id)}>
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={handleCancelModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Product</h2>
              <button className="modal-close-btn" onClick={handleCancelModal}>
                <Close size={20} />
              </button>
            </div>
            <form className="modal-form" onSubmit={(e) => { e.preventDefault(); handleSubmitProduct(); }}>
              <div className="form-group">
                <label>Product Description</label>
                <input
                  type="text"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Enter product description"
                />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  value={newProduct.quantity}
                  onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
                  placeholder="Enter quantity"
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={newProduct.status}
                  onChange={(e) => setNewProduct({ ...newProduct, status: e.target.value })}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="modal-submit">Add Product</button>
                <button type="button" className="modal-cancel" onClick={handleCancelModal}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
