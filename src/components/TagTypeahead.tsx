"use client";

import React, { useState } from 'react';

const TAG_OPTIONS = ['Urgent', 'VIP', 'Follow-up', 'Investor', 'First-time', 'Repeat', 'Hot', 'Cold'];

export default function TagTypeahead({ tags, setTags }: { tags: string[]; setTags: (tags: string[]) => void }) {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setInput(val);
    setSuggestions(TAG_OPTIONS.filter(tag => tag.toLowerCase().includes(val.toLowerCase()) && !tags.includes(tag)));
  }

  function addTag(tag: string) {
    setTags([...tags, tag]);
    setInput('');
    setSuggestions([]);
  }

  function removeTag(tag: string) {
    setTags(tags.filter(t => t !== tag));
  }

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && input.trim() && !tags.includes(input.trim())) {
      e.preventDefault();
      addTag(input.trim());
    }
  }

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 mb-2">Tags</label>
      
      {/* Existing Tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        {tags.map(tag => (
          <span key={tag} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
            {tag}
            <button 
              type="button" 
              className="ml-2 text-blue-600 hover:text-blue-800 font-bold text-lg leading-none"
              onClick={() => removeTag(tag)} 
              aria-label={`Remove ${tag} tag`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      {/* Tag Input */}
      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={handleInput}
          onKeyPress={handleKeyPress}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
          placeholder="Type to add tags (press Enter or select from suggestions)..."
          aria-label="Add new tag"
        />
        
        {/* Suggestions Dropdown */}
        {suggestions.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg">
            <ul className="max-h-48 overflow-y-auto">
              {suggestions.map(tag => (
                <li 
                  key={tag} 
                  className="px-4 py-3 cursor-pointer text-gray-900 font-medium hover:bg-blue-50 hover:text-blue-700 transition-colors border-b border-gray-100 last:border-b-0"
                  onClick={() => addTag(tag)}
                >
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {tag}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Helper text */}
      <p className="mt-2 text-sm text-gray-600">
        Type to search existing tags or create new ones. Press Enter to add custom tags.
      </p>
    </div>
  );
}
