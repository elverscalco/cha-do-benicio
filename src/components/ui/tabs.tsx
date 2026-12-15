import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'

const Tabs = TabsPrimitive.Root
const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>>(
 ({ className = '', ...props }, ref) => <TabsPrimitive.List ref={ref} className={['spfc-tabs-list', className].join(' ')} {...props} />
)
TabsList.displayName = 'TabsList'
const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>>(
 ({ className = '', ...props }, ref) => <TabsPrimitive.Trigger ref={ref} className={['spfc-tabs-trigger', className].join(' ')} {...props} />
)
TabsTrigger.displayName = 'TabsTrigger'
const TabsContent = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(
 ({ className = '', ...props }, ref) => <TabsPrimitive.Content ref={ref} className={['spfc-tabs-content', className].join(' ')} {...props} />
)
TabsContent.displayName = 'TabsContent'
export { Tabs, TabsList, TabsTrigger, TabsContent }
