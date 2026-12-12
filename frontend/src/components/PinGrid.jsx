
import PinCard from "./PinCard";

const PinGrid = ({ pins, onDelete }) => {
    if (!pins || pins.length === 0) {
        return (
            <div className="empty-state">
                <h2>No pins found</h2>
                <p>Start exploring or create your first pin!</p>
            </div>
        );
    }

    return (
        <div className="pin-grid">
            {pins.map((pin) => (
                <PinCard
                    key={pin._id}
                    pin={pin}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
};

export default PinGrid;
