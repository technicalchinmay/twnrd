import React, { useState } from 'react';

interface EditableSelectProps {
    label: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
    onAddNew: (newValue: string) => void;
    className?: string;
    placeholder?: string;
}

const EditableSelect: React.FC<EditableSelectProps> = ({ label, options, value, onChange, onAddNew, className = '', placeholder }) => {
    const [inputValue, setInputValue] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleAdd = () => {
        if (inputValue && !options.map(o => o.toLowerCase()).includes(inputValue.toLowerCase())) {
            onAddNew(inputValue);
            onChange(inputValue);
        }
        setInputValue('');
        setIsAdding(false);
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
        }
    }

    if (isAdding) {
        return (
            <div className={className}>
                <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="form-input text-sm py-1.5 px-2 flex-grow"
                        placeholder={`New ${label}...`}
                        autoFocus
                    />
                    <button type="button" onClick={handleAdd} className="btn btn-primary !py-1 !px-2.5 text-sm">Add</button>
                    <button type="button" onClick={() => setIsAdding(false)} className="text-gray-500 hover:text-gray-700 font-bold px-1 rounded-full transition-colors text-xl">&times;</button>
                </div>
            </div>
        );
    }

    return (
        <div className={className}>
             <label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>
            <div className="flex items-center gap-2">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="form-input text-sm py-1.5 px-2 flex-grow"
                >
                    <option value="">{placeholder || `Select ${label}...`}</option>
                    {options.map(option => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
                <button type="button" onClick={() => setIsAdding(true)} className="btn btn-secondary !py-0 !px-2.5 text-lg font-bold" title={`Add new ${label.toLowerCase()}`}>+</button>
            </div>
        </div>
    );
};

export default EditableSelect;