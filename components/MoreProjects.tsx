"use client";

import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";

type Project = {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  tags: string[];
  demoLink?: string;
};

export default function MoreProjects({ projects }: { projects: Project[] }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!projects.length) return null;

  return (
    <div className="mt-10">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="mx-auto flex items-center gap-3 rounded-full border border-surface-2 px-5 py-2.5 font-body text-sm font-medium text-text transition-colors hover:border-accent/50 hover:text-accent"
      >
        {isOpen ? "Show less" : `View more projects (${projects.length})`}
        <span className={`text-accent transition-transform ${isOpen ? "rotate-180" : ""}`}>↓</span>
      </button>

      {isOpen && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
