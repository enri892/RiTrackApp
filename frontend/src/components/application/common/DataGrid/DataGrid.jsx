import React from 'react';

export const DataGrid = ({ data, columns = 2 }) => (
    <div className={`data-grid cols-${columns}`}>
        {data.map((item, i) => (
            <div key={i} className="data-item">
                <label>{item.label}:</label>
                <span>{item.value || 'No especificado'}</span>
            </div>
        ))}
    </div>
);
export default DataGrid;