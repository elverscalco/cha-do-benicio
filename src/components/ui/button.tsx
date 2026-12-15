import * as React from 'react'
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default'|'outline'|'ghost'; size?: 'default'|'sm' }
const Button = React.forwardRef<HTMLButtonElement, Props>(({className='',variant='default',size='default',type='button',...props},ref)=>
 <button type={type} ref={ref} className={['spfc-ui-button','spfc-ui-button--'+variant,'spfc-ui-button--'+size,className].join(' ')} {...props}/>)
Button.displayName='Button'
export { Button }
