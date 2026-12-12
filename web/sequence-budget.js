// Shared by the UI preflight, worker, native exports and editor export.
export const SEQUENCE_LIMITS=Object.freeze({frames:10000,edge:8192,atlasPixels:16777216,samplePixels:33554432});
export function sequenceBudget(frameWidth,frameHeight,frames,requestedColumns=0){
 const atlas=requestedColumns>0,columns=atlas?Math.min(requestedColumns,frames):1;
 const rows=atlas?Math.ceil(frames/columns):1,width=frameWidth*columns,height=frameHeight*rows;
 const issues=[];
 if(frames>SEQUENCE_LIMITS.frames)issues.push('editor.moreThanFramesReduceFPSOrDuration');
 if(atlas&&(width>SEQUENCE_LIMITS.edge||height>SEQUENCE_LIMITS.edge||width*height>SEQUENCE_LIMITS.atlasPixels))issues.push('editor.atlasExceedsTheSizeBudgetReduceFrameSizeOrCount');
 if(frameWidth*frameHeight*frames>SEQUENCE_LIMITS.samplePixels)issues.push('editor.frameSequenceExceedsTheTotalPixelBudget');
 return {frameWidth,frameHeight,frames,columns,rows,width,height,empty:atlas?columns*rows-frames:0,valid:!issues.length,issues};
}
