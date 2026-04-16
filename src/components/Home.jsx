import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/home.css';
import { TrendingUp, ArrowUpRight, MoreVertical, ChevronDown, X } from 'lucide-react';

const productivityData = [
    { label: 'Before', value: 150, color: '#781826' },
    { label: 'After', value: 36, color: '#c3142f' },
];

const transportSeries = [
    { label: 'Transport Time', color: '#c3142f', data: [36, 30, 34, 33, 42] },
    { label: 'Target Time', color: '#8c8c8c', data: [28, 31, 27, 30, 36] },
];

const transportLabels = ['M', 'T', 'W', 'TH', 'F'];

const processSteps = [
    { title: 'Receiving', value: '80 Waiting', state: 'Waiting' },
    { title: 'Scanning', value: '45 Processing', state: 'Processing' },
    { title: 'Validation', value: '50 Validating', state: 'Validating' },
    { title: 'Conveyor', value: '120 In Transit', state: 'In Transit' },
    { title: 'Staging', value: '75 Staged', state: 'Staged' },
    { title: 'Storage', value: '700 Stored', state: 'Stored' },
    { title: 'SAP GR', value: '65 Completed', state: 'Completed' },
];

const bottleneckAlerts = [
    { icon: '⚠️', text: 'High Travel Time: 41.3 min Detected' },
    { icon: '❗', text: 'Conveyor Congestion Detected' },
];

const taskItems = [
    'Inspect Incoming Units',
    'Verify Serial Numbers',
    'Update Inventory Records',
    'Prepare Summary Report',
];

const liveActivities = [
    '10:45 AM - Unit Scanned: SN12345',
    '10:38 AM - Moved to Staging Area A',
    '10:25 AM - Stored in Aisle B3',
    '10:15 AM - GR Completed in SAP',
];

const detailCards = {
    units: {
        title: 'Units Received Today',
        summary: '1,203 units received today, with 92% processed within the SLA.',
        details: ['Inbound value: 1,203', 'Aged stock: 48 units', 'Average receipt time: 24 min'],
    },
    putaway: {
        title: 'Put-Away in Progress',
        summary: '15 orders are currently being moved to storage locations.',
        details: ['Total tasks: 15', 'Expected completion: 1.8 hrs', 'High-priority tasks: 4'],
    },
    inspections: {
        title: 'Pending Inspections',
        summary: '839 items are waiting for quality inspection before acceptance.',
        details: ['Critical inspections: 27', 'Average hold time: 45 min', 'Pending inspectors: 3'],
    },
    approvals: {
        title: 'Pending Approval',
        summary: '40 approval requests are pending review by supervisors.',
        details: ['Approved today: 34', 'Rejections: 2', 'Awaiting manager response: 4'],
    },
};

const Home = () => {
    const navigate = useNavigate();
    const [activeDetail, setActiveDetail] = useState(null);
    const [completedTasks, setCompletedTasks] = useState({});

    const toggleTask = (index) => {
        setCompletedTasks((prev) => ({
            ...prev,
            [index]: !prev[index],
        }));
    };

    const maxProductivity = Math.max(...productivityData.map((item) => item.value));
    const chartWidth = 520;
    const chartPadding = 40;
    const availableWidth = chartWidth - chartPadding * 2;
    const maxTransport = Math.max(...transportSeries.flatMap((series) => series.data));
    const minTransport = Math.min(...transportSeries.flatMap((series) => series.data));
    const transportRange = maxTransport - minTransport || 1;
    const transportChartPoints = transportSeries.map((series) => ({
        ...series,
        points: series.data.map((value, index) => {
            const x = chartPadding + (availableWidth / (transportLabels.length - 1)) * index;
            const y = 140 - ((value - minTransport) / transportRange) * 120;
            return { x, y, value };
        }),
    }));

    return (
        <div className='mainpage'>
            <header className="welcome-section">
                <h2 className='semibold'>Welcome, Supervisor!</h2>
                <p className='desc'>Stay on top of your tasks, manage inventory, and analytics!</p>
            </header>

            <section className="photo-section card">
                <div className="photo-section-top">
                    <h3 className="red-text">Inbound Process Overview</h3>
                </div>
                <div className="process-flow">
                    {processSteps.map((step) => (
                        <div key={step.title} className={`process-step ${step.state === 'Completed' ? 'completed' : ''}`}>
                            <span className="process-step-title">{step.title}</span>
                            <span className="process-step-count">{step.value}</span>
                            <span className="process-step-state">{step.state}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="dashboard-grid">
                <div className="card inventory-status">
                    <div className="card-header">
                        <h3 className="red-text">Inventory Status</h3>
                        <TrendingUp size={24} className="icon-red" />
                    </div>
                    <div className="stat-main">
                        <span className="big-number">8,532</span>
                        <p>Total Units in Stock</p>
                    </div>
                    <button className="view-btn" onClick={() => navigate('/inventory')}>View Inventory</button>

                    <div className="mini-stats-grid">
                        <div className="mini-card">
                            <div className="mini-header"><ChevronDown size={20} color="red" /> <MoreVertical size={20} /></div>
                            <span className="mini-num">56</span>
                            <p>Low Stock</p>
                            <small>This Month</small>
                        </div>
                        <div className="mini-card">
                            <div className="mini-header"><ArrowUpRight size={20} color="green" /> <MoreVertical size={20} /></div>
                            <span className="mini-num">1,203</span>
                            <p>Reserved Units</p>
                            <small>This Month</small>
                        </div>
                        <div className="mini-card">
                            <div className="mini-header"><ArrowUpRight size={20} color="green" /> <MoreVertical size={20} /></div>
                            <span className="mini-num">99.1%</span>
                            <p>Stock Accuracy</p>
                            <small>This Month</small>
                        </div>
                    </div>
                </div>

                <div className="ops-grid">
                    <div className="op-card red-bg clickable" onClick={() => setActiveDetail('units')}>
                        <div className="op-header"><span>Units Received Today</span> <ArrowUpRight size={22} /></div>
                        <span className="op-num">1,203</span>
                    </div>
                    <div className="op-card white-bg clickable" onClick={() => setActiveDetail('putaway')}>
                        <div className="op-header"><span>Put-Away in Progress</span> <ArrowUpRight size={22} /></div>
                        <span className="op-num">15</span>
                    </div>
                    <div className="op-card white-bg clickable" onClick={() => setActiveDetail('inspections')}>
                        <div className="op-header"><span>Pending Inspections</span> <ArrowUpRight size={22} /></div>
                        <span className="op-num">839</span>
                    </div>
                    <div className="op-card white-bg clickable" onClick={() => setActiveDetail('approvals')}>
                        <div className="op-header"><span>Pending Approval</span> <ArrowUpRight size={22} /></div>
                        <span className="op-num">40</span>
                    </div>
                </div>

                <div className="charts-col">
                    <div className="card chart-card productivity-card">
                        <div className="card-header chart-header-row">
                            <div>
                                <h3 className="red-text">Productivity Metrics</h3>
                                <small>Processing Time (Min)</small>
                            </div>
                            <div className="chart-legend">
                                <span className="legend-dot legend-grey"></span>
                                <small>Before</small>
                                <span className="legend-dot legend-red"></span>
                                <small>After</small>
                            </div>
                        </div>
                        <div className="productivity-chart">
                            {productivityData.map((item) => (
                                <div key={item.label} className="productivity-bar-wrapper">
                                    <div className="productivity-bar" style={{ height: `${(item.value / maxProductivity) * 100}%`, backgroundColor: item.color }}>
                                        <span>{item.value}</span>
                                    </div>
                                    <small>{item.label}</small>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="card table-card full-width">
                    <div className="card-header">
                        <h3 className="red-text">Recent Inbound Orders</h3>
                        <button className="link-btn" onClick={() => navigate('/orders')}>View All Orders &gt;</button>
                    </div>
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>PO Number</th>
                                <th>Item Description</th>
                                <th>Quantity</th>
                                <th>Status</th>
                                <th>Received Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[1, 2, 3, 4, 5].map((_, i) => (
                                <tr key={i}>
                                    <td>PO00123</td>
                                    <td>Model A Units</td>
                                    <td>20</td>
                                    <td><span className="status-tag">Inspecting</span></td>
                                    <td>09:54 AM</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="card chart-card transport-card">
                    <div className="card-header chart-header-row">
                        <div>
                            <h3 className="red-text">Transport Time</h3>
                            <small>Transport Time (Min)</small>
                        </div>
                        <div className="chart-legend">
                            <span className="legend-line legend-red"></span>
                            <small>Transport</small>
                            <span className="legend-line legend-grey"></span>
                            <small>Target</small>
                        </div>
                    </div>
                    <div className="transport-chart-content">
                        <svg viewBox="0 20 550 160" className="line-chart-svg">
                            <g className="grid-lines">
                                {[0, 1, 2, 3, 4].map((line) => (
                                    <line
                                        key={line}
                                        x1="40"
                                        y1={30 + line * 30}
                                        x2="580"
                                        y2={30 + line * 30}
                                        stroke="#f0f0f0"
                                        strokeWidth="1"
                                    />
                                ))}
                            </g>
                            {transportChartPoints.map((series) => (
                                <g key={series.label}>
                                    <polyline
                                        className={series.label === 'Transport Time' ? 'transport-line' : 'target-line'}
                                        fill="none"
                                        stroke={series.color}
                                        points={series.points.map((point) => `${point.x},${point.y}`).join(' ')}
                                    />
                                    {series.points.map((point, index) => (
                                        <g key={index}>
                                            <circle cx={point.x} cy={point.y} r="5" fill={series.color} />
                                            <text x={point.x} y={point.y - 12} textAnchor="middle" className="line-point-label">
                                                {point.value}
                                            </text>
                                        </g>
                                    ))}
                                </g>
                            ))}
                            {transportLabels.map((label, index) => {
                                const x = 40 + (index * (540 / (transportLabels.length - 1)));
                                return (
                                    <text key={label} x={x} y={170} textAnchor="middle" className="line-axis-label">
                                        {label}
                                    </text>
                                );
                            })}
                        </svg>
                    </div>
                </div>
            </div>

            <section className="bottom-section">
                {/* Bottleneck Alerts */}
                <div className="bottom-card bottleneck-card">
                    <div className="bottom-card-header">
                        <h3 className="section-title-small">Bottleneck Alerts ⚠️</h3>
                    </div>
                    <ul className="alert-list">
                        {bottleneckAlerts.map((alert, index) => (
                            <li key={index} className="alert-item animated-alert">
                                <span className="alert-icon-wrapper pulse">{alert.icon}</span>
                                <span className="alert-text">{alert.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Tasks Card */}
                <div className="bottom-card tasks-card">
                    <div className="bottom-card-header">
                        <h3 className="section-title-small">Tasks</h3>
                        <span className="task-counter">{Object.values(completedTasks).filter(Boolean).length}/{taskItems.length}</span>
                    </div>
                    <ul className="tasks-list">
                        {taskItems.map((task, index) => (
                            <li
                                key={task}
                                className={`task-item ${completedTasks[index] ? 'completed' : ''}`}
                                onClick={() => toggleTask(index)}
                            >
                                <span className={`task-check ${completedTasks[index] ? 'checked' : ''}`}>
                                    {completedTasks[index] ? '✓' : '○'}
                                </span>
                                <span className="task-text">{task}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Live Activity Feed */}
                <div className="bottom-card activity-card">
                    <div className="bottom-card-header">
                        <h3 className="section-title-small">Live Activity Feed</h3>
                        <span className="live-indicator"><span className="live-dot"></span>Live</span>
                    </div>
                    <ul className="activity-list">
                        {liveActivities.map((activity, index) => (
                            <li key={index} className="activity-item fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                                <span className="activity-bullet"></span>
                                <span className="activity-time">{activity.split(' - ')[0]}</span>
                                <span className="activity-text">{activity.split(' - ')[1]}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {activeDetail && (
                <div className="detail-modal-overlay" onClick={() => setActiveDetail(null)}>
                    <div className="detail-modal" onClick={(event) => event.stopPropagation()}>
                        <div className="detail-modal-header">
                            <h3>{detailCards[activeDetail].title}</h3>
                            <button className="close-detail-btn" onClick={() => setActiveDetail(null)}>
                                <X size={20} />
                            </button>
                        </div>
                        <p className="detail-summary">{detailCards[activeDetail].summary}</p>
                        <table className="detail-detail-table">
                            <thead>
                                <tr>
                                    <th>Metric</th>
                                    <th>Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detailCards[activeDetail].details.map((line) => {
                                    const [label, value] = line.split(':').map((item) => item.trim());
                                    return (
                                        <tr key={line}>
                                            <td>{label}</td>
                                            <td>{value ?? ''}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
