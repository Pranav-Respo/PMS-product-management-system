// this is apperror file
//it is responsible for creating a custom error class from inbuilt error class of JS
export class AppError extends Error{
    statusCode: number;
    status:string
    isOperational:boolean
    constructor(message:string,statusCode:number = 500){
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);
        this.statusCode = statusCode ?? 500;
        this.status = `${this.statusCode}`.startsWith('4')?"fail":"error";
        this.isOperational = true;
        // Todo: need to implement logging later
        console.log('here app error');
    }
}


//whenever a class extends another class its constructor must call  super()
//before accesing this