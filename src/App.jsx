import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { UserProvider } from './contexts/UserContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { UIProvider } from './contexts/UIContext';

import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import HealthProfile from './components/HealthProfile';

// New Pages
import Ingredients from './pages/Ingredients';
import IngredientDetails from './pages/IngredientDetails';
import Foods from './pages/Foods';
import FoodDetails from './pages/FoodDetails';
import DayPlans from './pages/DayPlans';
import DayPlanDetails from './pages/DayPlanDetails';

// Helper component to protect routes
function PrivateRoute({ children }) {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" />;
}

// Helper to ensure authenticated users don't see the login page again
function PublicRoute({ children }) {
  const { currentUser } = useAuth();
  return !currentUser ? children : <Navigate to="/profile" />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <UIProvider>
            <Router>
              <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300 font-sans">

                <Navbar />

              {/* Add padding-top to avoid content hiding behind fixed navbar */}
              <div className="pt-16">
                <Routes>
                  <Route path="/" element={<LandingPage />} />

                  <Route
                    path="/login"
                    element={
                      <PublicRoute>
                        <Login />
                      </PublicRoute>
                    }
                  />

                  <Route
                    path="/profile"
                    element={
                      <PrivateRoute>
                        <HealthProfile />
                      </PrivateRoute>
                    }
                  />

                  <Route
                    path="/ingredients"
                    element={
                      <PrivateRoute>
                        <Ingredients />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/ingredients/:id"
                    element={
                      <PrivateRoute>
                        <IngredientDetails />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/foods"
                    element={
                      <PrivateRoute>
                        <Foods />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/foods/:id"
                    element={
                      <PrivateRoute>
                        <FoodDetails />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/plans"
                    element={
                      <PrivateRoute>
                        <DayPlans />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/plans/:id"
                    element={
                      <PrivateRoute>
                        <DayPlanDetails />
                      </PrivateRoute>
                    }
                  />
                </Routes>
              </div>

              </div>
            </Router>
          </UIProvider>
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

