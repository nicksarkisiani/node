/* 1 sync, micro, macro tasks*/

console.log('start')


Promise.resolve().then(() => console.log('promise') )

setTimeout(() => {
    console.log("timeout")
}, 0)


const interval = setInterval(() => {
    console.log("Interval")
}, 100)

setTimeout(() => {
    console.log("Timeout 2")
    clearInterval(interval)
}, 100)

console.log('end')


// Вывод: start, end, promise, timeout, Interval, Timeout 2



/* 2 microtask vs macrotask*/


Promise.resolve().then(() => console.log("bla"))

setTimeout(() => {
    console.log('123')
}, 0)

// Вывод: bla, 123. Микротаски приоритетнее и выполняются раньше макротасков



/* 3 nextTick in node*/


process.nextTick(() => {
    console.log("tick")
})

Promise.resolve().then(() => console.log("promise"))

setTimeout(() => console.log('123'), 0)



/* 4. setTimeout vs setImmediate */

const fs = require("fs")

setTimeout(() => console.log('timeout out'), 0)

setImmediate(() => console.log('immediate out'))

fs.readFile("./test.txt", () => {
    
    setTimeout(() => console.log('timeout in'), 0)
    setImmediate(() => console.log('immediate in'))
})

// Вывод: в большинстве случае выполнится внешний таймаут раньше, чем сетимидиэйт, а внутри же первым гарантированно будет выполнен сет имедиэйт
// timeout out, immediate out, immediate in, timeout in



/* 5. event loop implementation  */

// Возьмем первое задание в качестве примера

const callStack = [];
const microQueue = [];
const macroQueue = [];

callStack.push(() => console.log("start"))
callStack.push(() => console.log("end"))

microQueue.push(() => console.log("promise"))

macroQueue.push(() => console.log("timeout"))

macroQueue.push(() => console.log("interval"))

macroQueue.push(() => {
    console.log("timeout 2")
    // clearInterval :)
})


// nextTick-ов не было, но если были то также добавили бы



function executeStack() {
    if(callStack.length > 0){
        const task = callStack.shift();
        task()
        executeStack()
    }
}

function executeMacro() {
    if(macroQueue.length > 0){
        const task = macroQueue.shift();
        callStack.push(task)
    }
    
}

function executeMicro() {
    if(microQueue.length > 0){
        const task = microQueue.shift();
        callStack.push(task)
        if(callStack.length > 0){
            executeStack()
        }
        executeMicro()
    }
    
}

function eventLoop() {

    while(callStack.length > 0 || microQueue.length > 0 || macroQueue.length > 0) {
        executeStack();
        executeMicro();
        executeMacro();
    }
}

eventLoop()
