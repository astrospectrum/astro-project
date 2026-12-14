"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import UserSearchModal from "./UserSearchModal";

export default function UserSearchTrigger() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="nav-icon"
        title="Search creators (Cmd+K)"
        aria-label="Search creators"
      >
        <Search size={19} />
      </button>

      <UserSearchModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}