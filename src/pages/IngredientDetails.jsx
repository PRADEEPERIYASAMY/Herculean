import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import BioTwinDashboard from '../components/BioTwinDashboard';
import { ChevronLeft, Trash2, Edit, Copy } from 'lucide-react';
import VitalityEditor from '../components/VitalityEditor';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import { useUI } from '../contexts/UIContext';
import { createIngredient } from '../utils/nutritionHelpers';

export default function IngredientDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { confirm, success, error } = useUI();
    const { profile } = useUser(); // Get user profile

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editedData, setEditedData] = useState(null);

    useEffect(() => {
        const fetchIngredient = async () => {
            if (!id) return;
            try {
                const docRef = doc(db, 'ingredients', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setData({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.error("No such document!");
                    navigate('/ingredients', { replace: true });
                }
            } catch (error) {
                console.error("Error fetching ingredient:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchIngredient();
    }, [id, navigate]);

    const handleDelete = async () => {
        const isConfirmed = await confirm("Delete Ingredient", "Are you sure you want to delete this ingredient? This action cannot be undone.", "Delete", "Cancel", true);
        if (isConfirmed) {
            try {
                await deleteDoc(doc(db, 'ingredients', id));
                navigate('/ingredients', { replace: true });
            } catch (err) {
                console.error("Error deleting document: ", err);
                error("Failed to delete ingredient.");
            }
        }
    };

    const handleSaveEdit = async () => {
        if (!editedData) return;
        try {
            await setDoc(doc(db, 'ingredients', id), editedData);
            setData(editedData);
            setIsEditing(false);
            success('Changes saved successfully!');
        } catch (err) {
            console.error("Error updating document: ", err);
            error("Failed to save changes.");
        }
    };

    const handleCopyData = () => {
        if (!data) return;
        navigator.clipboard.writeText(JSON.stringify(data, null, 2))
            .then(() => success('Ingredient data copied to clipboard!'))
            .catch(err => error('Failed to copy data: ' + err));
    };

    if (loading) return <div className="p-10 text-center text-zinc-500">Loading Biological Profile...</div>;
    if (!data) return null;

    if (isEditing) {
        return (
            <div className="max-w-3xl mx-auto pt-8 pb-32">
                <div className="px-4">
                    <VitalityEditor
                        initialData={data}
                        onChange={setEditedData}
                    />
                </div>
                
                {/* Apple Style Sticky Bottom Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800 p-4 pb-safe">
                    <div className="max-w-3xl mx-auto flex gap-3">
                        <button onClick={() => setIsEditing(false)} className="flex-1 py-3.5 rounded-2xl font-semibold text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors">
                            Cancel
                        </button>
                        <button onClick={handleSaveEdit} className="flex-1 py-3.5 rounded-2xl font-bold text-zinc-950 bg-white shadow-lg transition-transform active:scale-[0.98]">
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-zinc-950 min-h-screen pb-20">
            <BioTwinDashboard
                data={data}
                userTargets={profile?.lastAnalysis}
                onBack={() => navigate('/ingredients')}
                onCopy={handleCopyData}
                onEdit={() => { setEditedData(createIngredient(data)); setIsEditing(true); }}
                onDelete={handleDelete}
            />
        </div>
    );
}


