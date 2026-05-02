import { createBrowserRouter, Navigate } from "react-router";
import MobileShell from "./components/MobileShell";
import Layout from "./components/Layout";
import Home from "./components/Home";
import Quiz from "./components/Quiz";
import Settings from "./components/Settings";
import Stats from "./components/Stats";
import Onboarding from "./components/Onboarding";
import NotificationSettings from "./components/NotificationSettings";
import AppInfo from "./components/AppInfo";
import Login from "./components/Login";
import Signup from "./components/Signup";
import { AppGate, GuestOnly, OnboardingGate } from "./auth-gates";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: MobileShell,
    children: [
      {
        path: "login",
        element: (
          <GuestOnly>
            <Login />
          </GuestOnly>
        ),
      },
      {
        path: "signup",
        element: (
          <GuestOnly>
            <Signup />
          </GuestOnly>
        ),
      },
      {
        path: "onboarding",
        element: (
          <OnboardingGate>
            <Onboarding />
          </OnboardingGate>
        ),
      },
      {
        path: "",
        element: (
          <AppGate>
            <Layout />
          </AppGate>
        ),
        children: [
          { index: true, Component: Home },
          { path: "quiz", Component: Quiz },
          { path: "settings", Component: Settings },
          { path: "settings/notifications", Component: NotificationSettings },
          { path: "settings/app-info", Component: AppInfo },
          { path: "stats", Component: Stats },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
