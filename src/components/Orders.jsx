import React, { useMemo, useState } from 'react';
import { ClipboardList, Search, Filter, Pencil, Trash2, Download, ChevronDown, Check, X as Close } from 'lucide-react';
import '../styles/inventory.css';

const initialOrderData = [
    { id: 1, po: 'PO00190', description: 'Model X Units', quantity: 15, status: 'Inspecting', time: '09:34 AM' },
    { id: 2, po: 'PO00191', description: 'Model Y Units', quantity: 12, status: 'Pending', time: '10:15 AM' },
    { id: 3, po: 'PO00192', description: 'Model Z Units', quantity: 7, status: 'Ordered', time: '10:55 AM' },
    { id: 4, po: 'PO00193', description: 'Model Q Units', quantity: 18, status: 'Received', time: '11:20 AM' },
    { id: 5, po: 'PO00194', description: 'Model R Units', quantity: 22, status: 'Delivered', time: '12:10 PM' },
];

const filterStates = ['All', 'Inspecting', 'Pending', 'Ordered', 'Received', 'Delivered'];
const statusOptions = ['Inspecting', 'Pending', 'Ordered', 'Received', 'Delivered'];

const Orders = () => {
    const [orders, setOrders] = useState(initialOrderData);
    const [query, setQuery] = useState('');
    const [filterIndex, setFilterIndex] = useState(0);
    const [editRowId, setEditRowId] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [newOrder, setNewOrder] = useState({
        description: '',
        quantity: '',
        status: 'Pending',
    });

    const statusFilter = filterStates[filterIndex];

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const matchesQuery = `${order.description} ${order.status}`.toLowerCase().includes(query.toLowerCase());
            const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
            return matchesQuery && matchesStatus;
        });
    }, [orders, query, statusFilter]);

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
        const csv = generateCsv(filteredOrders);
        downloadFile(csv, 'orders-export.csv', 'text/csv;charset=utf-8;');
    };

    const handleExportPdf = () => {
        const htmlRows = filteredOrders
            .map((order) =>
                `<tr><td>${order.po}</td><td>${order.description}</td><td>${order.quantity}</td><td>${order.status}</td><td>${order.time}</td></tr>`
            )
            .join('');
        const html = `
      <html>
        <head>
          <title>Orders Export</title>
          <style>table{width:100%;border-collapse:collapse;}td,th{border:1px solid #ccc;padding:8px;text-align:left;}</style>
        </head>
        <body>
          <h2>Orders Export</h2>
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

    const handleOrderProduct = () => {
        setShowOrderModal(true);
    };

    const handleSubmitOrder = () => {
        if (!newOrder.description || !newOrder.quantity) {
            alert('Please fill in all fields');
            return;
        }
        const nextId = orders.length ? Math.max(...orders.map((order) => order.id)) + 1 : 1;
        setOrders([
            ...orders,
            {
                id: nextId,
                po: `PO00${200 + nextId}`,
                description: newOrder.description,
                quantity: parseInt(newOrder.quantity),
                status: newOrder.status,
                time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
            },
        ]);
        setShowOrderModal(false);
        setNewOrder({ description: '', quantity: '', status: 'Pending' });
    };

    const handleCancelModal = () => {
        setShowOrderModal(false);
        setNewOrder({ description: '', quantity: '', status: 'Pending' });
    };

    const totalOrders = orders.length;
    const totalOrderQuantity = orders.reduce((sum, item) => sum + item.quantity, 0);
    const avgMonthlyOrders = Math.round(totalOrderQuantity / 4);
    const completedOrders = orders.filter((item) => item.status === 'Delivered').length;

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
        setOrders((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    };

    const handleDeleteRow = (id) => {
        if (!window.confirm('Delete this order?')) {
            return;
        }
        setOrders((prev) => prev.filter((item) => item.id !== id));
        if (editRowId === id) {
            setEditRowId(null);
        }
    };

    return (
        <div className="mainpage">
            <header className="inventory-header">
                <div className="title-group">
                    <div className="title-with-icon">
                        <ClipboardList size={28} />
                        <h2>Order Management</h2>
                    </div>
                    <p className="desc">Stay on top of your tasks, manage inventory, and analytics!</p>
                </div>
            </header>

            <div className="inventory-actions">
                <div className="action-left">
                    <h3 className="products-label">Orders</h3>
                    <button className="outline-btn" onClick={handleOrderProduct}>
                        Order a Product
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
                    <span className="stat-label">Total Orders</span>
                    <span className="stat-value">{totalOrders}</span>
                    <span className="stat-change positive">vs last month</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Order Revenue</span>
                    <span className="stat-value">${(totalOrderQuantity * 120).toLocaleString()}</span>
                    <span className="stat-change positive">+9%</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Orders Completed</span>
                    <span className="stat-value">{completedOrders}</span>
                    <span className="stat-change positive">+7%</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Avg. Monthly Orders</span>
                    <span className="stat-value">{avgMonthlyOrders}</span>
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
                        {filteredOrders.map((order) => (
                            <tr key={order.id} className={editRowId === order.id ? 'editing-row' : ''}>
                                <td>{order.po}</td>
                                <td className="bold-text">{order.description}</td>
                                <td>{order.quantity}</td>
                                <td>
                                    {editRowId === order.id ? (
                                        <select
                                            className="status-select"
                                            value={order.status}
                                            onChange={(e) => updateStatus(order.id, e.target.value)}
                                        >
                                            {statusOptions.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        order.status
                                    )}
                                </td>
                                <td>{order.time}</td>
                                <td className="actions-cell">
                                    {editRowId === order.id ? (
                                        <>
                                            <button className="icon-btn-row" onClick={handleSaveRow}>
                                                <Check size={18} />
                                            </button>
                                            <button className="icon-btn-row" onClick={cancelEdit}>
                                                <Close size={18} />
                                            </button>
                                        </>
                                    ) : (
                                        <button className="icon-btn-row" onClick={() => toggleEditRow(order.id)}>
                                            <Pencil size={18} />
                                        </button>
                                    )}
                                    <button className="icon-btn-row" onClick={() => handleDeleteRow(order.id)}>
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Orders;
