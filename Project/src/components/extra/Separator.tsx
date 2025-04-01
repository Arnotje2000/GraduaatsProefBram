import React from 'react';

const Separator: React.FC = () => {
    return (
        <div className="flex min-h-screen flex-col py-4 max-w-2xl mx-auto">
            <div className="min-h-[30vh]"></div>
                <hr className='border-[var(--color-3)]' />
            <div className="min-h-[30vh]"></div>
        </div>
    );
};

export default Separator;