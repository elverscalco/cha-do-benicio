import * as React from 'react'
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog'
const AlertDialog=AlertDialogPrimitive.Root
const AlertDialogTrigger=AlertDialogPrimitive.Trigger
const AlertDialogAction=AlertDialogPrimitive.Action
const AlertDialogCancel=AlertDialogPrimitive.Cancel
const AlertDialogTitle=AlertDialogPrimitive.Title
const AlertDialogDescription=AlertDialogPrimitive.Description
const AlertDialogContent=React.forwardRef<React.ElementRef<typeof AlertDialogPrimitive.Content>,React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>>(({className='',children,...props},ref)=>
 <AlertDialogPrimitive.Portal>
  <AlertDialogPrimitive.Overlay className="spfc-dialog-overlay"/>
  <AlertDialogPrimitive.Content ref={ref} className={['spfc-dialog-content',className].join(' ')} {...props}>{children}</AlertDialogPrimitive.Content>
 </AlertDialogPrimitive.Portal>)
AlertDialogContent.displayName='AlertDialogContent'
export {AlertDialog,AlertDialogTrigger,AlertDialogAction,AlertDialogCancel,AlertDialogTitle,AlertDialogDescription,AlertDialogContent}
