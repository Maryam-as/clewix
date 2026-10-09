"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import SignupEmailStep from "./signup-email-step";
import SignupPasswordStep from "./signup-password-step";
import SignupProfileStep, {
  type SignupResult,
  type SignupProfileData,
} from "./signup-profile-step";
import { authClient } from "@/lib/auth-client";

type SignupFlowProps = {
  onChooseAnotherMethod: () => void;
};
type SignupStep = "email" | "password" | "profile";
type UserData = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
};

const initialUserData: UserData = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
};

export default function SignupFlow({ onChooseAnotherMethod }: SignupFlowProps) {
  const [step, setStep] = useState<SignupStep>("email");
  const [userData, setUserData] = useState<UserData>(initialUserData);

  const router = useRouter();

  function handleEmailChange(email: string) {
    setUserData((prev) => {
      return {
        ...prev,
        email,
      };
    });
  }

  function handleEmailSubmit(email: string) {
    handleEmailChange(email);
    setStep("password");
  }

  function handlePasswordChange(password: string) {
    setUserData((prev) => {
      return {
        ...prev,
        password,
      };
    });
  }

  function handlePasswordSubmit(password: string) {
    handlePasswordChange(password);
    setStep("profile");
  }

  function handleProfileChange(profileData: SignupProfileData) {
    setUserData((prev) => {
      return {
        ...prev,
        ...profileData,
      };
    });
  }

  async function handleProfileSubmit(
    profileData: SignupProfileData,
  ): Promise<SignupResult> {
    const name = `${profileData.firstName} ${profileData.lastName}`;

    try {
      const { error } = await authClient.signUp.email(
        {
          name,
          email: userData.email,
          password: userData.password,
          callbackURL: "/user-dashboard",
        },
        {
          onSuccess() {
            setUserData(initialUserData);
            router.replace("/user-dashboard");
          },
        },
      );

      if (error) {
        return {
          error: "We couldn't create your account. Please try again.",
        };
      }

      return {};
    } catch {
      return {
        error: "We couldn't create your account. Please try again.",
      };
    }
  }

  function handlePasswordBack() {
    setStep("email");
  }

  function handleProfileBack() {
    setStep("password");
  }

  switch (step) {
    case "email":
      return (
        <SignupEmailStep
          initialEmail={userData.email}
          onEmailChange={handleEmailChange}
          onEmailSubmit={handleEmailSubmit}
          onChooseAnotherMethod={onChooseAnotherMethod}
        />
      );
    case "password":
      return (
        <SignupPasswordStep
          email={userData.email}
          initialPassword={userData.password}
          onPasswordChange={handlePasswordChange}
          onPasswordSubmit={handlePasswordSubmit}
          onBack={handlePasswordBack}
        />
      );
    case "profile":
      return (
        <SignupProfileStep
          initialFirstName={userData.firstName}
          initialLastName={userData.lastName}
          onProfileChange={handleProfileChange}
          onProfileSubmit={handleProfileSubmit}
          onBack={handleProfileBack}
        />
      );
  }
}
