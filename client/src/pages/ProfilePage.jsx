import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/recoveryService';
import { User, Phone, Mail, ShieldAlert, Plus, Trash2, CheckCircle2, Shield, Heart } from 'lucide-react';

export const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [caregiver, setCaregiver] = useState(null);
  const [contacts, setContacts] = useState(user?.emergencyContacts || []);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    loadCaregiver();
  }, []);

  const loadCaregiver = async () => {
    try {
      const data = await authService.getMyCaregiver();
      setCaregiver(data.caregiver);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddContact = () => {
    if (!newContactName || !newContactPhone) return;
    const updated = [...contacts, { name: newContactName, phone: newContactPhone, relation: newContactRelation || 'Family' }];
    setContacts(updated);
    setNewContactName('');
    setNewContactPhone('');
    setNewContactRelation('');
  };

  const handleRemoveContact = (idx) => {
    setContacts(contacts.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authService.updateProfile({ name, emergencyContacts: contacts });
      setUser(res.user);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <User className="w-8 h-8 text-teal-400" /> Account & Caregiver Safety Profile
        </h1>
        <p className="text-sm text-slate-400 mt-1">Manage user information, view assigned caregiver details, and update emergency contacts</p>
      </div>

      {savedNotice && (
        <div className="bg-emerald-500/20 text-emerald-300 p-4 rounded-2xl border border-emerald-500/30 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Profile & Emergency Contacts updated successfully!
        </div>
      )}

      {/* Feature 1: Assigned Caregiver Details */}
      {caregiver && (
        <div className="bg-slate-900/90 p-6 rounded-3xl border border-amber-500/30 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Heart className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white">Assigned Primary Caregiver</h3>
          </div>

          <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <img src={caregiver.avatar} alt={caregiver.name} className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400" />
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase text-amber-400 tracking-wider">Caregiver / Family Sponsor</span>
              <h4 className="font-bold text-white text-base">{caregiver.name}</h4>
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" /> {caregiver.email}
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-slate-900/90 p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Personal Account Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 text-white text-sm rounded-xl p-3 border border-slate-800" />
            </div>
            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1">Email Address</label>
              <input type="email" value={user?.email || ''} disabled className="w-full bg-slate-950/50 text-slate-500 text-sm rounded-xl p-3 border border-slate-800" />
            </div>
          </div>
        </div>

        {/* Emergency Contacts Section */}
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" /> Zero-Typing Emergency Broadcast Contacts
          </h3>

          <div className="space-y-2">
            {contacts.map((c, idx) => (
              <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-sm">{c.name} ({c.relation})</h4>
                  <p className="text-xs text-slate-400">{c.phone} {c.email ? `• ${c.email}` : ''}</p>
                </div>
                <button type="button" onClick={() => handleRemoveContact(idx)} className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add New Emergency Contact */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-teal-400 uppercase">Add New Contact</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" value={newContactName} onChange={(e) => setNewContactName(e.target.value)} placeholder="Contact Name" className="bg-slate-900 text-white text-xs rounded-xl p-2.5 border border-slate-800" />
              <input type="text" value={newContactPhone} onChange={(e) => setNewContactPhone(e.target.value)} placeholder="Phone Number" className="bg-slate-900 text-white text-xs rounded-xl p-2.5 border border-slate-800" />
              <input type="text" value={newContactRelation} onChange={(e) => setNewContactRelation(e.target.value)} placeholder="Relation (e.g. Sister)" className="bg-slate-900 text-white text-xs rounded-xl p-2.5 border border-slate-800" />
            </div>
            <button type="button" onClick={handleAddContact} className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-bold px-4 py-2 rounded-xl">
              <Plus className="w-4 h-4" /> Add Contact
            </button>
          </div>
        </div>

        <button type="submit" className="w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold py-3.5 rounded-xl shadow-lg shadow-teal-500/20 text-sm">
          Save Safety Profile
        </button>
      </form>
    </div>
  );
};
