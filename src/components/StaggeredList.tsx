'use client';

import { ReactNode, Children } from 'react';

export default function StaggeredList({ children }: { children: ReactNode }) {
  // Convert children to array to safely map over them
  const childrenArray = Children.toArray(children);
  
  return (
    <div className="flex flex-col gap-4">
      {childrenArray.map((child, index) => (
        <div 
          key={index}
          className="animate-stagger-in opacity-0"
          style={{ 
            animationDelay: `${index * 50}ms`, 
            animationFillMode: 'forwards' 
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
