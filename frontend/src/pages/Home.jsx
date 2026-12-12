
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import PinGrid from "../components/PinGrid";
import api from "../services/api";

const Home = () => {
    const [pins, setPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchPins = async (keyword = "") => {
        try {
            setLoading(true);
            setError("");

            const response = keyword
                ? await api.get(`/pins/search?q=${encodeURIComponent(keyword)}`)
                : await api.get("/pins");

            setPins(response.data.pins);
        } catch (error) {
            setError(
                error.response?.data?.message || "Unable to load pins."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPins();
    }, []);

    const handleDelete = (id) => {
        setPins(previous => previous.filter(pin => pin._id !== id));
    };

    return (
        <>
            <Navbar onSearch={fetchPins} />

            <main className="page-container">
                <section className="welcome-section">
                    <h1>Discover your next inspiration.</h1>
                    <p>Explore ideas, creativity and inspiration on PinSpace.</p>
                </section>

                {loading ? (
                    <div className="loading">Loading pins...</div>
                ) : error ? (
                    <div className="error-message">{error}</div>
                ) : (
                    <PinGrid
                        pins={pins}
                        onDelete={handleDelete}
                    />
                )}
            </main>
        </>
    );
};

export default Home;
