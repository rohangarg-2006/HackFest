import React, { useState, useContext } from 'react';
import { Mycontext } from '../context/context';
import { useNavigate } from 'react-router-dom'; // ✅ Import navigate
import { signup } from '../lib/api';

const SignupForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: ''
  });

  const { updateUser } = useContext(Mycontext);
  const [submittedData, setSubmittedData] = useState(null);
  const navigate = useNavigate(); // ✅ Initialize navigate

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const findedone = await signup(formData);

      updateUser(findedone);

      setSubmittedData(formData);
      setFormData({ name: '', phone: '', password: '' });

      navigate('/');
    } catch (error) {
      console.error('Error during signup:', error);
      alert(error.message || "Something went wrong during signup.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-cyan-900 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
        <h2 className="text-2xl font-bold mb-1 text-center text-white">Create Account</h2>
        <p className="mb-5 text-center text-sm text-slate-300">Set up your mailbox in under a minute</p>

        <input
          type="text"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full p-2.5 mb-4 border border-white/20 bg-slate-900/60 text-white rounded-lg"
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone"
          value={formData.phone}
          onChange={handleChange}
          className="w-full p-2.5 mb-4 border border-white/20 bg-slate-900/60 text-white rounded-lg"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-2.5 mb-4 border border-white/20 bg-slate-900/60 text-white rounded-lg"
          required
        />

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:brightness-110 text-slate-950 p-2.5 rounded-lg font-semibold"
        >
          Sign Up
        </button>

        {submittedData && (
          <div className="mt-4 text-sm text-cyan-200 text-center">
            Account created for {submittedData.name}
          </div>
        )}
      </form>
    </div>
  );
};

export default SignupForm;
