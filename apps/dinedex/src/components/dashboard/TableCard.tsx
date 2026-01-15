import { ReactNode } from 'react'

interface TableCardProps {
    title: string
    action?: ReactNode
    children: ReactNode
    className?: string
}

export const TableCard = ({
    title,
    action,
    children,
    className = ''
}: TableCardProps) => {
    return (
        <div className={`overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 sm:px-6 ${className}`}>
            <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
                </div>
                {action && (
                    <div className="flex items-center gap-3">
                        {action}
                    </div>
                )}
            </div>

            <div className="overflow-x-auto">
                {children}
            </div>
        </div>
    )
}
