import React from 'react';
import RiderCard from '../RiderCard';

function RidersGrid({ riders, onRiderClick, company }) {    
    if (!riders || riders.length === 0) {
        return null;
    }

    return (
        <div id="gridRidersCard" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '15px',
            marginTop: '10px'
        }}>
            {riders.map((rider, i) => (
                <RiderCard
                    key={rider.riderId || i}
                    rider={rider}
                    onClick={onRiderClick}
                />
            ))}
        </div>
    );
}

export default RidersGrid;